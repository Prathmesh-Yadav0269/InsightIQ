# Project Context: InsightIQ – AI Operations Consultant

## Project Name
**InsightIQ – AI Operations Consultant**

## Problem Statement
Traditional business intelligence (BI) tools (such as Power BI, Tableau, or Looker) are powerful for visualizing data but have major limitations for average operational teams:
- **Descriptive, Not Prescriptive**: They display *what* happened (e.g., "sales fell by 15%"), but fail to explain *why* it happened or *how* to resolve it.
- **Complex for Business Users**: Building and interpreting dashboards requires technical data analyst skills.
- **No Remediation Guidance**: Standard reports do not recommend immediate actionable steps or prioritize operational errors.

## Solution
InsightIQ bridges this gap by acting as an **AI Operations Consultant**. Instead of just rendering charts, it:
1. **Understands & Cleans**: Automatically parses uploaded CSV/Excel files and identifies anomalies, duplicate rows, missing fields, or incorrect types.
2. **Diagnoses & Scores**: Calculates a dynamic **Business Health Score** and isolates operational bottlenecks.
3. **Explains Root Causes**: Provides clear explanations of *why* an issue occurred (e.g., supply chain lag combined with a surge in demand).
4. **Recommends Decisions**: Serves prioritized, step-by-step solutions like an external consultant would.
5. **Interactive Conversation**: Allows users to chat with their business data in plain natural language (e.g., *"What is causing our highest margin leak?"*).

## Main Modules
- **Dataset Manager (Upload & Preview)**: Secure upload system supporting CSV/XLSX.
- **Data Cleaner**: Cleans and validates tables.
- **Analytics Dashboard**: Operational key performance indicators (KPIs) and summaries.
- **AI Operations Consultant (Insights)**: Diagnoses business health and outputs corrective actions.
- **Interactive Chat with Data**: Natural language query engine over the dataset schema.
- **PDF Report Builder**: Formats insights into professional executive summaries.

## Difference from Traditional BI
| Feature | Traditional BI (Power BI/Tableau) | InsightIQ |
| :--- | :--- | :--- |
| **Primary Value** | Visualizing data points | Prescriptive business suggestions |
| **User Persona** | Data Analysts / Developers | Business Owners / Operations Managers |
| **Output Type** | Charts and filters | Diagnoses, root cause, recommendations |
| **Interaction** | Drills and cross-filtering | Natural Language chat & PDF executive reports |
| **Actions** | Interpreted by the user | Auto-generated priority checklists |

## Phase-wise Development Plan
- **Phase 1 (Current)**: Frontend UI Foundation & SaaS Mockups.
- **Phase 2**: Backend Server & Database Integration (Auth, User Profiles).
- **Phase 3**: Dataset Upload pipelines & Data Preview tables.
- **Phase 4**: Automated Data Cleaning engine & Dataset Type understanding.
- **Phase 5**: AI Insights generation, Chat with Data (LLM integration), and PDF export capabilities.
