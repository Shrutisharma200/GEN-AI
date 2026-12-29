import { useState, useRef } from "react"
import { useInterview } from "../hooks/useinterview"
import "../style/home.scss"
import { useNavigate } from "react-router"
import { useAuth } from "../../auth/hooks/useAuth"

const Home = () => {
  const { loading, generateReport, reports } = useInterview()

  const [jobDescription, setJobDescription] = useState("")
  const [selfDescription, setSelfDescription] = useState("")
  const [selectedResumeName, setSelectedResumeName] = useState("")
  const [generating, setGenerating] = useState(false)

  const resumeInputRef = useRef(null)
  const navigate = useNavigate()
  const { handleLogout } = useAuth()

  const logoutUser = async () => {
    try {
      await handleLogout()
      navigate("/login")
    } catch (error) {
      alert("Logout failed. Please try again.")
    }
  }

  const handleGenerateReport = async (e) => {
    e.preventDefault()

    const resumeFile = resumeInputRef.current?.files?.[0]

    if (!jobDescription.trim()) {
      alert("Please enter the job description.")
      return
    }

    if (!resumeFile && !selfDescription.trim()) {
      alert("Please upload a resume or enter your self-description.")
      return
    }

    if (resumeFile) {
      if (resumeFile.type !== "application/pdf") {
        alert("Please upload a PDF file only.")
        return
      }

      if (resumeFile.size > 3 * 1024 * 1024) {
        alert("Resume size must not exceed 3MB.")
        return
      }
    }

    try {
      setGenerating(true)

      const report = await generateReport({
        jobDescription,
        selfDescription,
        resumeFile
      })

      if (report?._id) {
        navigate(`/interview/${report._id}`)
      } else {
        alert("Interview report could not be generated.")
      }

    } catch (error) {
      console.error("Generate report error:", error)

      alert(
        error.response?.data?.message ||
        error.message ||
        "Something went wrong. Please try again."
      )
    } finally {
      setGenerating(false)
    }
  }

  if (loading && !generating) {
    return (
      <main className="loading-screen">
        <h1>Loading your interview plans...</h1>
      </main>
    )
  }

  return (
    <main className="interview-plan">

    
      <header className="plan-header">

        <h1>
          Create Your Custom <span>Interview Plan</span>
        </h1> 

          <span className="header-tag">
          AI INTERVIEW PREPARATION
        </span>

        <p>
          Let our AI analyze the job requirements and your unique
          profile to build a winning strategy.
        </p>
      </header>

      <form className="plan-form" onSubmit={handleGenerateReport}>

        {/* Job Description */}
        <section className="job-panel">

          <div className="section-heading">
            <div className="section-title">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <rect x="3.5" y="7" width="17" height="13" rx="2" />
                <path d="M8 7V5a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M3.5 12h17M10 12v2h4v-2" />
              </svg>

              <h2>Target Job Description</h2>
            </div>

            <span className="required-badge">Required</span>
          </div>

          <div className="job-description-wrap">
            <label
              className="visually-hidden"
              htmlFor="jobDescription"
            >
              Target job description
            </label>

            <textarea
              id="jobDescription"
              name="jobDescription"
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              maxLength={5000}
              placeholder={`Paste the full job description here...

Example: Frontend Developer required with knowledge of React, JavaScript, HTML, CSS, REST APIs and responsive design.`}
            />

            <span className="character-count">
              {jobDescription.length} / 5000 chars
            </span>
          </div>
        </section>

        {/* User Profile */}
        <section className="profile-panel">

          <div className="section-heading profile-heading">
            <div className="section-title">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="8" r="3.5" />
                <path d="M5 20v-1.5a7 7 0 0 1 14 0V20z" />
              </svg>

              <h2>Your Profile</h2>
            </div>
          </div>

          {/* Resume Upload */}
          <div className="resume-section">

            <label className="field-label" htmlFor="resume">
              Upload Resume <span>(Recommended)</span>
            </label>

            <input
              ref={resumeInputRef}
              className="visually-hidden"
              onChange={(e) => {
                setSelectedResumeName(
                  e.target.files?.[0]?.name || ""
                )
              }}
              id="resume"
              name="resume"
              type="file"
              accept=".pdf,application/pdf"
            />

            <label className="resume-dropzone" htmlFor="resume">

              <span className="upload-symbol">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M7.5 18.5h-1a4 4 0 0 1-.7-7.94A6.5 6.5 0 0 1 18.4 9a4.75 4.75 0 0 1-.9 9.5h-1" />
                  <path d="M12 16V10m0 0-2.5 2.5M12 10l2.5 2.5" />
                </svg>
              </span>

              {selectedResumeName ? (
                <>
                  <strong>Resume Selected</strong>
                  <small className="selected-file">
                    {selectedResumeName}
                  </small>
                </>
              ) : (
                <>
                  <strong>Click to upload resume</strong>
                  <small>PDF only (Max 3MB)</small>
                </>
              )}

            </label>
          </div>

          {/* OR Divider */}
          <div className="or-divider">
            <span>OR</span>
          </div>

          {/* Self Description */}
          <div className="self-description">

            <label
              className="field-label"
              htmlFor="selfDescription"
            >
              Quick Self-Description
            </label>

            <textarea
              id="selfDescription"
              name="selfDescription"
              value={selfDescription}
              onChange={(e) => setSelfDescription(e.target.value)}
              placeholder="Briefly describe your education, experience, technical skills and projects..."
            />

          </div>

          {/* Notice */}
          <div className="profile-notice">
            <span className="notice-icon">i</span>

            <p>
              Either a <strong>Resume</strong> or a
              <strong> Self Description</strong> is required.
            </p>
          </div>

        </section>

        {/* Generate Button */}
        <footer className="plan-footer">

          <p>
            AI-Powered Strategy Generation
            <span>•</span>
            Approx 30s
          </p>

          <button
            className="generate-button"
            type="submit"
            disabled={generating}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" />
            </svg>

            {generating
              ? "Generating..."
              : "Generate My Interview Strategy"}
          </button>

        </footer>

        {/* Recent Reports */}
        {reports?.length > 0 && (
          <section className="recent-reports">

            <div className="reports-heading">
              <div>
                <span className="reports-subtitle">
                  YOUR HISTORY
                </span>

                <h2>My Recent Interview Plans</h2>
              </div>

              <span className="reports-count">
                {reports.length} Reports
              </span>
            </div>

            <ul className="reports-list">

              {reports.map((report) => (
                <li
                  key={report._id}
                  className="report-item"
                  onClick={() => navigate(`/interview/${report._id}`)}
                >
                  <h3>
                    {report.title || "Untitled Position"}
                  </h3>

                  <p className="report-meta">
                    Generated on{" "}
                    {new Date(report.createdAt).toLocaleDateString()}
                  </p>

                  <p
                    className={`match-score ${report.matchScore >= 80
                      ? "score--high"
                      : report.matchScore >= 60
                        ? "score--mid"
                        : "score--low"
                      }`}
                  >
                    Match Score: {report.matchScore}%
                  </p>
                </li>
              ))}

            </ul>
          </section>
        )}

      </form>
    </main>
  )
}

export default Home