# RetainIQ - Data-Driven Student Retention & Wellness

RetainIQ is a comprehensive, AI-powered platform designed to identify, predict, and prevent student dropouts while fostering a supportive educational environment. By leveraging Machine Learning (ML) and Artificial Intelligence (AI), RetainIQ provides actionable insights and dedicated interfaces for both students and counselors.

## 🚀 Features

### 🎓 For Students
- **Dashboard**: A comprehensive overview of academic progress, wellness, and engagement.
- **AI Counsellor**: 24/7 intelligent conversational agent to discuss academic stress, career paths, and emotional well-being.
- **Study Plan**: Personalized study schedules and roadmaps.
- **Analytics**: Visual breakdowns of academic performance and engagement metrics.
- **Resources & Scholarships**: Curated academic materials and financial aid opportunities.
- **Notifications**: Reminders for upcoming deadlines, sessions, and alerts.

### 🧑‍🏫 For Counsellors/Advisors
- **Dashboard**: High-level metrics on the student body, retention rates, and risk alerts.
- **ML Predictor & High-Risk Cases**: Machine Learning models (powered by TensorFlow.js & ONNX) that predict dropout probabilities and flag at-risk students for early intervention.
- **Students Data & Analytics**: Deep dive into individual and cohort-level student metrics.
- **Session Management**: Schedule and manage counselling sessions with students.
- **Class Selection**: Organize interventions and analytics by classes/cohorts.

## 🛠️ Tech Stack
- **Frontend**: React 19, Vite, TypeScript
- **Styling**: Tailwind CSS, Motion (Animations), Lucide React (Icons)
- **State Management**: Zustand
- **Authentication**: Firebase Auth, Google OAuth
- **Machine Learning**: TensorFlow.js, ONNX Runtime Web
- **Charts & Data Visualization**: Recharts
- **Data Parsing**: PapaParse, SheetJS (xlsx)

## ⚙️ Run Locally

**Prerequisites:** Node.js (v18+)

1. Clone the repository and navigate to the project folder.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up environment variables:
   Copy `.env.example` to `.env.local` and configure your API keys.
   ```bash
   cp .env.example .env.local
   ```
   **Required Keys:**
   - `GEMINI_API_KEY`: For the AI Counsellor features.
   - `VITE_GROQ_API_KEY`: Groq API Key (if used for inference).
   - `VITE_GOOGLE_CLIENT_ID`: Google OAuth Client ID for authentication.
   - Firebase config keys (if using full Firebase integration).

4. Run the development server:
   ```bash
   npm run dev
   ```
5. Open your browser and navigate to `http://localhost:3000` (or the port specified in your console).

## 📦 Build for Production

To create a production-ready build:
```bash
npm run build
```
You can then preview the build with:
```bash
npm run preview
```

## 🤝 Contributing
Contributions, issues, and feature requests are welcome! Feel free to check the issues page.
