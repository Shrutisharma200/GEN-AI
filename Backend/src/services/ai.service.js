
const { GoogleGenAI } = require("@google/genai")
const { z } = require("zod")
const { zodToJsonSchema } = require("zod-to-json-schema")
const puppeteer = require("puppeteer")

const ai = new GoogleGenAI({
    apiKey: process.env.GOOGLE_GENAI_API_KEY
})

const MODEL = "gemini-3.5-flash-lite"

// Retry helper for temporary Gemini errors
const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms))

async function generateContentWithRetry(options) {
    for (let attempt = 0; attempt < 4; attempt++) {
        try {
            return await ai.models.generateContent(options)
        } catch (error) {
            if (error.status !== 503 || attempt === 3) {
                throw error
            }

            console.log(
                `Gemini busy. Retrying... Attempt ${attempt + 1}`
            )

            await wait(1000 * (2 ** attempt))
        }
    }
}

// Interview Report Schema
const interviewReportSchema = z.object({
    matchScore: z.number().min(0).max(100),

    technicalQuestions: z.array(z.object({
        question: z.string(),
        intention: z.string(),
        answer: z.string()
    })).min(5),

    behavioralQuestions: z.array(z.object({
        question: z.string(),
        intention: z.string(),
        answer: z.string()
    })),

    skillGaps: z.array(z.object({
        skill: z.string(),
        severity: z.enum(["low", "medium", "high"])
    })),

    preparationPlan: z.array(z.object({
        day: z.number().int().positive(),
        focus: z.string(),
        tasks: z.array(z.string())
    })),

    title: z.string()
})

// Generate Interview Report
async function generateInterviewReport({
    resume,
    selfDescription,
    jobDescription
}) {
    const prompt = `
        Generate an interview report for the candidate.

        Generate exactly:
        - 5 technical questions
        - 3 behavioral questions
        - A 5-day preparation plan

        Include the intention and suggested answer
        for each question.

        Keep answers short and clear.
        Include only relevant skill gaps.

        Resume: ${resume}
        Self-description: ${selfDescription}
        Job description: ${jobDescription}
    `

    const response = await generateContentWithRetry({
        model: MODEL,
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: zodToJsonSchema(
                interviewReportSchema
            )
        }
    })

    const report = interviewReportSchema.parse(
        JSON.parse(response.text)
    )

    return report
}

// Convert HTML to PDF
async function generatePdfFromHtml(htmlContent) {
    const browser = await puppeteer.launch({
        headless: true,
        args: ["--no-sandbox", "--disable-setuid-sandbox"]
    })

    try {
        const page = await browser.newPage()

        await page.setJavaScriptEnabled(false)
        await page.setRequestInterception(true)

        page.on("request", request => {
            request.abort()
        })

        await page.setContent(htmlContent, {
            waitUntil: "networkidle0"
        })

        const pdfBuffer = await page.pdf({
            format: "A4",
            printBackground: true,
            margin: {
                top: "20mm",
                bottom: "20mm",
                left: "15mm",
                right: "15mm"
            }
        })

        return Buffer.from(pdfBuffer)
    } finally {
        await browser.close()
    }
}

// Generate Resume PDF
async function generateResumePdf({
    resume,
    selfDescription,
    jobDescription
}) {
    const resumePdfSchema = z.object({
        html: z.string()
    })

    const prompt = `
        Generate a professional resume for the candidate
        based on the following details.

        Resume: ${resume}
        Self-description: ${selfDescription}
        Job description: ${jobDescription}

        Return a JSON object with a single field "html"
        containing the complete HTML resume.

        Requirements:
        - Tailor the resume to the job description.
        - Highlight relevant skills and experience.
        - Do not invent skills, experience or education.
        - Keep the design simple and professional.
        - Make the resume ATS friendly.
        - Use a single-column layout.
        - Use readable fonts and clear headings.
        - Use inline CSS or a style tag.
        - Keep the resume within 1-2 A4 pages.
    `

    const response = await generateContentWithRetry({
        model: MODEL,
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: zodToJsonSchema(
                resumePdfSchema
            )
        }
    })

    const jsonContent = resumePdfSchema.parse(
        JSON.parse(response.text)
    )

    const pdfBuffer = await generatePdfFromHtml(
        jsonContent.html
    )

    return pdfBuffer
}

module.exports = {
    generateInterviewReport,
    generateResumePdf
}
