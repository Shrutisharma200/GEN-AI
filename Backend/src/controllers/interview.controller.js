const pdfParse = require("pdf-parse")
const { generateInterviewReport, generateResumePdf } = require("../services/ai.service")
const interviewReportModel = require("../model/interviewReport.model")


async function generateInterviewReportController(req, res) {
 
    
    if (!req.file) {
        return res.status(400).json({
            message: "Please upload your resume."
        })
    }

    const { selfDescription, jobDescription } = req.body

    if (
        typeof selfDescription !== "string" ||
        !selfDescription.trim() ||
        typeof jobDescription !== "string" ||
        !jobDescription.trim()
    ) {
        return res.status(400).json({
            message: "Self description and job description are required."
        })
    }
    const parser = new pdfParse.PDFParse({ data: req.file.buffer })
    const resumeContent = await parser.getText()

    if (!resumeContent.text.trim()) {
    return res.status(400).json({
        message: "Uploaded PDF contains no readable text."
    })
}
    if (!resumeContent.text.trim()) {
    return res.status(400).json({
        message: "Uploaded PDF contains no readable text."
    })
}

    const interviewReportByAi = await generateInterviewReport({
        resume: resumeContent.text,
        selfDescription,
        jobDescription
    })

    const interviewReport = await interviewReportModel.create({
        user: req.user.id,
        resume: resumeContent.text,
        selfDescription,
        jobDescription,
        ...interviewReportByAi
    })

    res.status(201).json({
        message: "Interview report generated successfully",
        interviewReport
    })
}

async function getInterviewReportByIdController(req, res) {
    const { interviewId } = req.params

    const interviewReport = await interviewReportModel.findOne({ _id: interviewId, user: req.user.id })

    if (!interviewReport) {
        return res.status(404).json({
            message: "Interview report not found."
        })
    }

    res.status(200).json({
        message: "Interview report fetched successfully.",
        interviewReport
    })
}

async function getAllInterviewReportsController(req, res) {
    const interviewReports = await interviewReportModel.find({
        user: req.user.id

    })
        .sort({ createdAt: -1 }).select("-selfDescription -jobDescription -__v -technicalQuestions -behavioralQuestions -skillGaps -preparationPlan")

    res.status(200).json({
        message: "Interview reports fetched successfully",
        interviewReports
    })
}

async function generateResumePdfController(req, res) {
    const { interviewReportId } = req.params

    const interviewReport = await interviewReportModel.findOne({
        _id: interviewReportId,
        user: req.user.id
    })

    if (!interviewReport) {
        return res.status(404).json({
            message: "Interview report not found."
        })
    }

    const { resume, jobDescription, selfDescription } = interviewReport

    const pdfBuffer = await generateResumePdf({
        resume,
        jobDescription,
        selfDescription
    })

    res.set({
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename=resume_${interviewReportId}.pdf`
    })

    res.send(pdfBuffer)
}

module.exports = { generateInterviewReportController, getInterviewReportByIdController, getAllInterviewReportsController, generateResumePdfController }