# GEN-AI – AI Interview Preparation Platform

A full-stack MERN application that helps users prepare for interviews through AI-generated interview reports.

## Features

- User registration and login
- Resume PDF upload
- Job description analysis
- AI-generated interview questions
- Resume and job matching score
- Skill gap analysis
- Personalized preparation plan
- Interview report history
- AI-powered resume PDF generation

## Tech Stack

**Frontend**
- React.js
- Vite
- SCSS
- Axios

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication

**AI Integration**
- Google Gemini API

## Project Structure

```text
GEN-AI/
├── Backend/
│   ├── src/
│   ├── package.json
│   └── .env
├── Frontend/
│   ├── src/
│   └── package.json
└── README.md
```

## Installation

### 1. Clone the repository

```bash
git clone https://github.com/Shrutisharma200/GEN-AI.git
cd GEN-AI
```

### 2. Setup Backend

```bash
cd Backend
npm install
```

Create a `.env` file inside the Backend folder.

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
GOOGLE_GENAI_API_KEY=your_gemini_api_key
```

Start the backend:

```bash
npm start
```

### 3. Setup Frontend

Open another terminal.

```bash
cd Frontend
npm install
npm run dev
```

## Local URLs

- Frontend: http://localhost:5173
- Backend: http://localhost:3000

## Author

Shruti Sharma

GitHub: [Shrutisharma200](https://github.com/Shrutisharma200)
