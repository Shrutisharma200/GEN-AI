const express = require("express")
const authRouter = require('./routes/auth.routes')
const cookieParser = require("cookie-parser")
const cors = require("cors")
const interviewRouter = require('./routes/interview.routes')

const app = express()


app.use(cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true
}))

app.use(express.json({ limit: "10mb" }))
app.use(cookieParser())

app.use("/api/auth", authRouter)
app.use("/api/interview", interviewRouter)

app.use((err, req, res, next) => {
    console.error(err)

    if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({
        message: "Resume PDF must be 3 MB or smaller."
    })
}

    res.status(err.status || 500).json({
        message: err.message || "Internal Server Error"
    })
})

app.get("/", (req, res) => {
    res.send("GEN-AI Backend is running successfully!")
})

module.exports = app;   