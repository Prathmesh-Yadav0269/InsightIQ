# Prompt Log: Phase 1 Specifications

This log records the original system directives and prompt scope constraints used to establish the InsightIQ Phase 1 codebase.

---

## Initial Phase 1 Prompt Summary

### Core Objective
Initialize **InsightIQ – AI Operations Consultant** as a professional React + Vite + Tailwind CSS mockup application resembling an premium enterprise SaaS tool.

### Constraints & Exclusions
- No backend servers, databases, or API integrations.
- No live AI endpoints, agents, or LLM tokens.
- No live CSV or Excel parsing library pipelines.
- No real-time forecasting, calculations, or machine-learning anomaly detections.
- No fake/pre-saved auth credentials. All components must present beautiful interactive behaviors using mock datasets only.

### Modules Required
1. **Landing Page**: Marketing features, hero messaging ("Turn raw business data into decisions with an AI Operations Consultant"), why it differs from normal BI tools, custom call-to-actions, and professional visual dividers.
2. **Authentication UI**: Login & Register entry points (standard email, password, and sign-up parameters).
3. **Admin Dashboard**: Core telemetry overview (Business Health Scores, quick diagnostics list, metrics, charts, and activity summaries).
4. **Data Importation UI**: Drag-and-drop region, file validations, progress overlays, and guideline guides.
5. **Data Inspector (Preview)**: Overview indices (columns, missing nodes, types), dynamic HTML preview grid, cleaning checklists.
6. **Consultant Advisor (AI Insights)**: Health metric diagnostics, priorities list (High, Medium, Low alerts), root causes, actions.
7. **Consultant Sandbox (Chat)**: Left panel for dataset structure, main query board, suggestion prompts (top business issues, best categories, focus areas).
8. **Reports Exporter UI**: Layout summary lists, generation triggers, archive records.

---

## File Path Target Schema
```
insightiq/
│
├── client/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── layout/
│   │   │   ├── common/
│   │   │   ├── cards/
│   │   │   ├── charts/
│   │   │   └── upload/
│   │   ├── pages/
│   │   │   ├── LandingPage.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── UploadDataset.jsx
│   │   │   ├── DataPreview.jsx
│   │   │   ├── AIInsights.jsx
│   │   │   ├── ChatWithData.jsx
│   │   │   └── Reports.jsx
│   │   ├── routes/
│   │   │   └── AppRoutes.jsx
│   │   ├── data/
│   │   │   └── mockData.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   └── package.json
```

---

## Phase 2 Prompt Summary

### Core Objective
Build the Node.js / Express backend foundation using Mongoose/MongoDB, set up JWT-based authentication APIs, and connect frontend Login & Register page handlers to this backend database, securing the console routes using a React route guard wrapper.

### Constraints & Exclusions
- The database starts completely empty of mock users, seed items, or fake datasets. No hardcoding of dashboard reports in controllers.
- No AI consulting features (insights, chatbot engine) or files preprocessing pipelines implemented yet.
- Frontend styling templates must remain intact; only auth functionality and user widget bindings are integrated.

### Implemented Endpoints
- `POST /api/auth/register` (Registers email/fullName/password, hashes password via hooks, returns token).
- `POST /api/auth/login` (Validates email/password credentials, returns JWT token).
- `GET /api/auth/me` (Protected path, returns logged-in user context).

---

## Phase 3 Prompt Summary

### Core Objective
Implement real CSV and Excel (.xlsx, .xls) dataset uploads and preview functionality in the console, replacing all mock datasets in these slots. Files must be stored on disk and metadata saved in MongoDB.

### Constraints & Exclusions
- Clean production database starting with empty tables (no seed/mock datasets, mock reports, mock users).
- Only the first 50 rows of uploaded spreadsheets are saved in the MongoDB document preview array.
- No AI diagnostics or cleaning modules enabled yet.

### Implemented Endpoints
- `POST /api/datasets/upload` (Protected route; multer parser saves metadata in Mongoose, stores file on disk).
- `GET /api/datasets` (Protected route; returns current user's datasets).
- `GET /api/datasets/:id/preview` (Protected route; returns dynamic preview details).
- `DELETE /api/datasets/:id` (Protected route; unlinks file on disk and removes metadata from database).

---

## Phase 4 Prompt Summary

### Core Objective
Build a real data cleaning, profiling, data quality scoring, and dataset classification engine. Save the profiling data, cleaning summary, and recommended charts in MongoDB, and display them in a diagnostic report dashboard inside the React client.

### Constraints & Exclusions
- The database remains clean of mock uploads, and the application uses only user-uploaded datasets.
- The full cleaned datasets are NOT stored in MongoDB; only the metadata, stats, recommended charts, and first 50 rows of cleaned preview rows are stored.
- No AI/LLM API integrations yet.

### Implemented Endpoints
- `POST /api/datasets/:id/analyze` (Protected route; reads full file, cleans and profiles data, categorizes dataset, calculates quality score, generates charts, and updates database).
- `GET /api/datasets/:id/summary` (Protected route; returns cached analysis summary results).

## Phase 5 Prompt Summary

### Core Objective
Implement Phase 5 (AI Insights + Natural Language Chat) using Google Gen AI SDK (`@google/genai`), enforcing strict model fallbacks, 25s timeout races, database-backed message logging, safe JSON parsers, and a global React error boundary.

### Constraints & Exclusions
- Do not redesign the entire UI.
- Do not expose API keys to the client.
- Never transfer full raw datasets to the AI service (only send structured column metadata and the first 50 preview rows).
- Use only these models in this exact order: `gemma-4-31b-it` -> `gemma-4-26b-a4b-it` -> `gemini-3.1-flash-lite`.
- Implement robust rendering guards (optional chaining, fallback default values) to prevent white screens during API failures.

### Implemented Endpoints
- `POST /api/insights/:datasetId/generate` (Protected route; triggers LLM analysis and saves `AIInsight` results).
- `GET /api/insights/:datasetId` (Protected route; returns saved/cached insights).
- `POST /api/chat/:datasetId` (Protected route; logs user message, generates AI answer using history, and saves response).
- `GET /api/chat/:datasetId/history` (Protected route; returns chronological chat logs).

---

## Phase 6 Prompt Summary

### Core Objective
Implement Phase 6 (Professional PDF Report Generator) using pure Node.js `pdfkit` to synthesize real dataset metadata, data cleaning logs, column profiling statistics, recommended charts, and Gemini AI operations insights into a recruiter-ready executive PDF report.

### Constraints & Exclusions
- Do not use paid PDF services or external binary renderers.
- Do not create mock or hardcoded report cards; all report metrics and downloads must be dynamic from backend MongoDB models and files.
- Strictly require completion of Phase 4 analysis and Phase 5 AI insights before generating reports.
- Do not expose server filesystem paths to the client.
- Exclude generated report files from version control and nodemon restart watchers.

### Implemented Endpoints
- `POST /api/reports/:datasetId/generate` (Protected route; runs PDFKit generator and saves `Report` document in MongoDB).
- `GET /api/reports/:datasetId` (Protected route; returns saved report history for the user and dataset).
- `GET /api/reports/download/:reportId` (Protected route; streams PDF binary file as an attachment).
- `DELETE /api/reports/:reportId` (Protected route; deletes report from disk and MongoDB).

---

## Phase 7 Prompt Summary

### Core Objective
Prepare the InsightIQ platform for production deployment through authentication hardening, resource ownership isolation, environment security, production CORS configuration, graceful shutdown handling, build validation, and end-to-end regression testing.

### Constraints & Exclusions
- Do not deploy the application.
- Do not redesign the UI or PDF report engine.
- Do not create fake/mock data or seed users/datasets.
- Do not expose API keys or secrets to the client.
- Preserve existing working functionality across all phases.
