# Project Roadmap & Milestones

This file outlines the phase-by-phase task breakdown for the implementation of **InsightIQ – AI Operations Consultant**.

---

## Phase 1: Frontend UI Foundation (Completed)
Build a production-quality dashboard interface and marketing site.
- [x] Scaffold Vite + React app layout.
- [x] Configure Tailwind CSS, custom corporate HSL themes, global typography, and responsive breakpoints.
- [x] Establish route structures and setup React Router DOM.
- [x] Implement reusable layout elements: Sidebar and top Navbar.
- [x] Build reusable presentation units: KPI metrics, HealthScore visualization, and drag-and-drop modules.
- [x] Construct 9 mock-up interface views:
  - Landing Marketing Page
  - Credentials Form (Login, Signup)
  - Admin Dashboard Hub (with responsive charts and dynamic KPIs)
  - Data Import Module
  - Interactive Table Preview
  - AI Advisor Diagnosis interface
  - Interactive Natural Language Sandbox
  - Executive PDF Summary exporter UI
- [x] Deliver initial workspace documentation.

---

## Phase 2: Backend Server & Database Integration (Completed)
Build user registration, secure session authentication, and initial database setup.
- [x] Initialize Express.js/Node.js app (`server/`).
- [x] Set up MongoDB/Mongoose models (User, Dataset, ActivityLog).
- [x] Implement JWT (JSON Web Token) authentication flow.
- [x] Build endpoints: `/api/auth/register` and `/api/auth/login`.
- [x] Secure routes with JWT verification middleware.
- [x] Integrate database status and user profile indicators in the client top Navbar.

---

## Phase 3: Dataset Upload & Schema Parser (Completed)
Allow file imports, parse schema, and generate a live structural overview.
- [x] Implement multer upload engine on server.
- [x] Connect client Drag-Drop UI with `/api/datasets/upload`.
- [x] Parse file formats (.csv, .xlsx) in memory using `xlsx` or `csv-parse`.
- [x] Inferred column type classification (Strings, Numbers, Integers, Date fields, Boolean structures).
- [x] Expose metadata: row and column counts, missing values count, duplicate rows count.
- [x] Connect client Preview table to display live parsed dataset rows.

---

## Phase 4: Data Cleaning + Dataset Understanding (Completed)
Build a real data cleaning, profiling, data quality scoring, and dataset understanding engine.
- [x] Run full dataset parsing and metadata calculations.
- [x] Clean data: trim headers/strings, normalize null-indicators, remove completely empty rows, deduplicate rows.
- [x] Detect column data types (number, date, boolean, text, empty).
- [x] Profile columns: compute unique value counts, extract sample values, calculate numeric ranges (min, max, average) and date boundaries.
- [x] Detect dataset category (Sales, HR, Inventory, Finance, Operations, General Business) using column keyword matching.
- [x] Compute overall Data Quality Score out of 100 with deduction logic.
- [x] Generate chart recommendations based on column type profiles and categories.
- [x] Save analysis results securely in MongoDB and display on-demand report dashboards.

---

## Phase 5: AI Insights & Intelligent Chat (Completed)
Integrate LLM API, prompt engineering, chat memory, and diagnostic synthesis.
- [x] Integrate official `@google/genai` package for Google Gen AI SDK.
- [x] Configure primary/fallback/backup model chains: `gemma-4-31b-it` -> `gemma-4-26b-a4b-it` -> `gemini-3.1-flash-lite`.
- [x] Implement 25s timeout races per model in `aiService.js` to ensure stability.
- [x] Construct detailed prompt templates for business diagnostic insights and natural language chat queries.
- [x] Implement database-backed chat memory to allow follow-up questions over dataset stats.
- [x] Build robust optional chaining and defensive rendering logic to prevent blank screens.
- [x] Integrate global `ErrorBoundary` to wrap client routing.
- [x] Deliver fully functional end-to-end integration and run full validation.

---

## Phase 6: Professional PDF Report Generator (Completed)
Build a real data-driven executive PDF report exporter using pure Node.js PDFKit.
- [x] Install and configure `pdfkit` dependency in server.
- [x] Create Mongoose `Report` model with dataset, user, and insight relationships.
- [x] Create `pdfReportGenerator.js` utility constructing A4 executive reports:
  - Header & branding banner (InsightIQ, dataset name, timestamps).
  - Dataset overview & domain understanding taxonomy.
  - Data quality score & cleaning summary statistics.
  - Column profiles matrix (types, missing %, uniques, min/max/average).
  - Recommended visualizations suggestions.
  - AI executive summary, key insights, detected anomalies, root cause analysis, recommendations, management focus, and limitations.
  - Multi-page running footers with automatic pagination.
- [x] Implement protected report controller & routes:
  - `POST /api/reports/:datasetId/generate`
  - `GET /api/reports/:datasetId`
  - `GET /api/reports/download/:reportId`
  - `DELETE /api/reports/:reportId`
- [x] Create frontend `reportService.js` handling generation, history retrieval, blob download, and deletion.
- [x] Implement production `Reports.jsx` UI with readiness validations, generation progress, and previous reports archive.
- [x] Add direct "Generate Report" action triggers on Dataset cards.
- [x] Complete end-to-end testing with zero build errors and no mock data.

---

## Phase 7: Final Production Readiness & Deployment Preparation (Completed)
Production hardening, security, configuration, and readiness verification.
- [x] Remove all mock and demo datasets from user-facing app.
- [x] Enforce strict user ownership validation on all dataset, insight, chat, and report endpoints.
- [x] Harden authentication with email normalization, password hashing, and duplicate checks.
- [x] Secure environment variables with safe `.env.example` templates and `.gitignore` coverage.
- [x] Keep AI API keys backend-only with primary/fallback/backup model chains.
- [x] Configure production-ready CORS with dynamic `CLIENT_URL` support.
- [x] Implement production error handler hiding internal stack traces.
- [x] Add graceful process shutdown listeners (`SIGTERM`, `SIGINT`) in `server.js`.
- [x] Verify frontend production build (`npm run build`) with 0 errors.
- [x] Verify backend production start command (`npm start`) with clean MongoDB connection.
- [x] Pass full end-to-end regression suite with 0 errors.
