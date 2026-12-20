# InsightIQ – AI Operations Consultant

InsightIQ is an AI-powered operations consultant and business intelligence platform designed to translate raw operational data (CSV/Excel files) into clear, actionable business insights, prioritized remediation checklists, and interactive natural-language data chats.

---

## Project Overview
Traditional BI dashboards show *what* happened, but don't explain *why* or *how* to solve the underlying problems. InsightIQ bridges this gap by automatically cleaning data, calculating a dynamic **Business Health Score**, diagnosing root causes of margin or inventory issues, and letting users chat with the spreadsheet data directly in plain language.

---

## Tech Stack

### Frontend
- **Framework Core**: React (v19) + Vite
- **Styling**: Tailwind CSS (v3) + PostCSS
- **Routing**: React Router DOM (v6)
- **Visual Icons**: Lucide React
- **Analytics Charts**: Recharts

### Backend
- **Framework Core**: Express.js + Node.js
- **Database**: MongoDB (via Mongoose ODM)
- **Authentication**: JWT (JSON Web Token) with bcryptjs password hashing
- **Middleware**: express-validator, morgan, cors, dotenv

---

## Phase-wise Development Plan
- **Phase 1 (Completed)**: Frontend UI Foundation, SaaS layout grids, routing, 9 high-fidelity interactive page mockups, and client documentation.
- **Phase 2 (Completed)**: Backend Server & Database Integration (Node, Express, MongoDB, JWT Auth, Client API integrations).
- **Phase 3 (Completed)**: Dataset Upload pipelines, CSV/XLSX parsing, column type detection, & Data Preview tables.
- **Phase 4 (Completed)**: Data Cleaning + Dataset Understanding (Profiling statistical metrics, duplicate/missing value processing, classification, quality scoring, and chart recommendations).
- **Phase 5 (Completed)**: AI Insights, LLM API integration, Chat with Data (AI conversation), stability fixes, React Error Boundary integration.
- **Phase 6 (Completed)**: Professional PDF Report Generator (PDFKit backend engine, synthesis of cleaning metrics, column profiles, recommended charts, and AI consulting insights into downloadable executive PDF summaries).
- **Phase 7 (Completed)**: Final Production Readiness & Deployment Preparation (Authentication hardening, user-isolated dataset/report authorization, production CORS, graceful shutdown, environment security, and zero mock data).

---

## Getting Started

To run the application locally, you will need to start both the backend server and the frontend client.

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed (v18+ recommended) and a running instance of [MongoDB](https://www.mongodb.com/).

### 1. Run Backend Server
1. Navigate into the server directory:
   ```bash
   cd server
   ```
2. Create a `.env` file from the example:
   ```bash
   copy .env.example .env
   ```
   Modify the values in `.env` (configure `GOOGLE_AI_API_KEY` for generative AI).
3. Install package dependencies:
   ```bash
   npm install
   ```
4. Start the backend in development mode:
   ```bash
   npm run dev
   ```
   The backend will start running on `http://localhost:5000`.

### 2. Run Frontend Client
1. In a new terminal window, navigate into the client directory:
   ```bash
   cd client
   ```
2. Install package dependencies:
   ```bash
   npm install
   ```
3. Start the Vite local development server:
   ```bash
   npm run dev
   ```
4. Open the displayed local URL in your browser (typically `http://localhost:5173`).

---

## Testing & Verifying Features

### 1. AI Insights
- Log in and navigate to the **Data Preview** page of an uploaded dataset.
- Click **Analyze Dataset** to complete Phase 4 cleaning/profiling diagnostics.
- Navigate to **AI Insights** (via sidebar, dataset card, or header link).
- Click **Generate AI Insights** to trigger the AI consulting diagnosis.

### 2. Chat With Data
- Navigate to the **Chat With Data** page.
- Select a suggested question or type a custom natural language query over your dataset.

### 3. Professional PDF Report Generator (Phase 6)
- Navigate to the **Reports** page (or click **Generate Report** on any dataset card).
- Verify dataset readiness: ensures both Phase 4 analysis and Phase 5 AI insights are completed.
- Click **Generate PDF Report** to create a downloadable executive brief.
- Download the generated PDF to inspect the cover section, data quality metrics, column profiling matrix, and AI consulting diagnosis.
- Test report management: download and delete previous reports from the archive table.

---

## Project Ownership & Maintenance

- **Current Owner & Maintainer**: Prathmesh Yadav
- **Repository**: [https://github.com/Prathmesh-Yadav0269/InsightIQ](https://github.com/Prathmesh-Yadav0269/InsightIQ)

*Historical Git commit authorship is preserved for accurate provenance.*


