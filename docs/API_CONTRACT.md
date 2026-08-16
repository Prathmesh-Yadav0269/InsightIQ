# API Contract: InsightIQ Backend Endpoints

This document outlines the API endpoints implemented in the development phases of **InsightIQ – AI Operations Consultant**.

---

## Base URL
`http://localhost:5000/api`

---

## Authentication Endpoints

### 1. Register User
- **Route**: `POST /api/auth/register`
- **Description**: Registers a new business user account.
- **Request Body**:
  ```json
  {
    "name": "Jane Doe",
    "email": "jane@example.com",
    "password": "Password123"
  }
  ```
- **Response (201 Created)**:
  ```json
  {
    "success": true,
    "token": "JWT_TOKEN_HERE",
    "user": {
      "id": "user_6723b",
      "name": "Jane Doe",
      "email": "jane@example.com"
    }
  }
  ```

### 2. Login User
- **Route**: `POST /api/auth/login`
- **Description**: Authenticates an existing user and returns a token.
- **Request Body**:
  ```json
  {
    "email": "jane@example.com",
    "password": "Password123"
  }
  ```
- **Response (200 OK)**:
  ```json
  {
    "success": true,
    "token": "JWT_TOKEN_HERE",
    "user": {
      "id": "user_6723b",
      "name": "Jane Doe",
      "email": "jane@example.com"
    }
  }
  ```

---

## Dataset Operations (Protected Routes)
*All routes below require `Authorization: Bearer <token>` header.*

### 3. Upload Dataset
- **Route**: `POST /api/datasets/upload`
- **Description**: Uploads a CSV/XLSX file (under 10MB) and stores it on disk.
- **Request Type**: `multipart/form-data`
- **Request Body**:
  - `file`: File object
- **Response (201 Created)**:
  ```json
  {
    "success": true,
    "message": "Dataset uploaded and parsed successfully",
    "data": {
      "datasetId": "6a356cf309fe1c06f19c20dc",
      "originalName": "sales_q2.csv",
      "fileType": "csv",
      "fileSize": 13555,
      "totalRows": 240,
      "totalColumns": 6,
      "columns": [
        {"name": "Date", "type": "date"},
        {"name": "Product", "type": "text"},
        {"name": "Category", "type": "text"},
        {"name": "Sales", "type": "number"},
        {"name": "Quantity", "type": "number"},
        {"name": "Profit", "type": "number"}
      ],
      "previewRows": [...]
    }
  }
  ```

### 4. Get Dataset Preview
- **Route**: `GET /api/datasets/:id/preview`
- **Description**: Fetches dataset columns, types, and raw preview rows.
- **Response (200 OK)**:
  ```json
  {
    "success": true,
    "message": "Dataset preview retrieved successfully",
    "data": {
      "datasetId": "6a356cf309fe1c06f19c20dc",
      "originalName": "sales_q2.csv",
      "fileType": "csv",
      "fileSize": 13555,
      "totalRows": 240,
      "totalColumns": 6,
      "columns": [...],
      "previewRows": [...]
    }
  }
  ```

### 5. Analyze Dataset
- **Route**: `POST /api/datasets/:id/analyze`
- **Description**: Triggers data cleaning, profiling, type classification, quality scoring, and chart recommendation.
- **Response (200 OK)**:
  ```json
  {
    "success": true,
    "message": "Dataset analysis completed successfully",
    "data": {
      "datasetId": "6a356cf309fe1c06f19c20dc",
      "analysisStatus": "completed",
      "datasetType": {
        "name": "Sales Dataset",
        "confidence": 100,
        "matchedColumns": ["Sales", "Profit", "Product", "Quantity", "Category"]
      },
      "dataQualityScore": 100,
      "cleaningSummary": {
        "totalRows": 240,
        "totalColumns": 6,
        "missingValues": 0,
        "duplicateRows": 0,
        "emptyColumns": 0,
        "cleanedRows": 240,
        "removedDuplicates": 0,
        "columnsWithMissingValues": 0,
        "status": "completed"
      },
      "columnProfiles": [
        {
          "name": "Sales",
          "type": "number",
          "missingCount": 0,
          "missingPercentage": 0,
          "uniqueCount": 18,
          "sampleValues": ["120.50", "80.00", ...],
          "min": 15.75,
          "max": 300,
          "average": 112.25
        }
      ],
      "cleanedPreviewRows": [...],
      "recommendedCharts": [
        {
          "chartType": "bar",
          "title": "Sales Revenue by Product",
          "xAxis": "Product",
          "yAxis": "Sales",
          "reason": "Shows Sales performance across individual products to highlight top-selling inventory."
        }
      ]
    }
  }
  ```

### 6. Get Dataset Analysis Summary
- **Route**: `GET /api/datasets/:id/summary`
- **Description**: Returns saved analysis results from MongoDB.
- **Response (200 OK)**:
  ```json
  {
    "success": true,
    "message": "Dataset analysis summary retrieved successfully",
    "data": {
      "datasetId": "6a356cf309fe1c06f19c20dc",
      "originalName": "sales_q2.csv",
      "analysisStatus": "completed",
      "datasetType": {...},
      "dataQualityScore": 100,
      "cleaningSummary": {...},
      "columnProfiles": [...],
      "cleanedPreviewRows": [...],
      "recommendedCharts": [...]
    }
  }
  ```

### 7. Delete Dataset
- **Route**: `DELETE /api/datasets/:id`
- **Description**: Deletes the database document and purges the file from local storage.
- **Response (200 OK)**:
  ```json
  {
    "success": true,
    "message": "Dataset deleted successfully"
  }
  ```

---

## AI Consulting & Chat (Protected Routes)
*All routes below require `Authorization: Bearer <token>` header.*

### 8. Generate AI Insights
- **Route**: `POST /api/insights/:datasetId/generate`
- **Description**: Triggers primary -> fallback -> backup generative AI processing sequence over dataset cleaning metrics and column profiles.
- **Response (201 Created)**:
  ```json
  {
    "success": true,
    "message": "AI insights generated successfully",
    "data": {
      "_id": "6a63285a51a620822eb938d5",
      "user": "6a366175a8e0cd190b052aa5",
      "dataset": "6a63285a51a620822eb938d5",
      "executiveSummary": "Dataset summary detail text...",
      "datasetUnderstanding": {
        "datasetType": "Sales Dataset",
        "dataQualityComment": "Healthy range profile."
      },
      "keyInsights": [
        {
          "title": "Low Apparel Margins",
          "description": "High returns rates on Category Apparel...",
          "importance": "High"
        }
      ],
      "detectedProblems": [...],
      "rootCauseAnalysis": [...],
      "recommendations": [...],
      "managementFocus": [...],
      "limitations": [...],
      "modelUsed": "gemma-4-31b-it",
      "createdAt": "2026-07-24T08:50:00Z"
    }
  }
  ```

### 9. Get Saved AI Insights
- **Route**: `GET /api/insights/:datasetId`
- **Description**: Retrieves the latest saved AI insight diagnosis record for the dataset.
- **Response (200 OK)**:
  ```json
  {
    "success": true,
    "message": "AI insights retrieved successfully",
    "data": {
      "_id": "6a63285a51a620822eb938d5",
      "executiveSummary": "...",
      "keyInsights": [...],
      "modelUsed": "gemma-4-31b-it"
    }
  }
  ```

### 10. Post Chat Query to Dataset
- **Route**: `POST /api/chat/:datasetId`
- **Description**: Sends a query inside the conversational sandbox. Appends user query and generates an AI response.
- **Request Body**:
  ```json
  {
    "message": "What is the category performance like?"
  }
  ```
- **Response (201 Created / 201 Fallback Logged)**:
  ```json
  {
    "success": true,
    "message": "Reply generated successfully",
    "data": {
      "_id": "6a6328a351a620822eb93910",
      "user": "6a366175a8e0cd190b052aa5",
      "dataset": "6a63285a51a620822eb938d5",
      "role": "assistant",
      "message": "AI advice answer text...",
      "evidence": ["Ev 1", "Ev 2"],
      "limitations": "Inferred data bounds.",
      "modelUsed": "gemini-3.1-flash-lite",
      "createdAt": "2026-07-24T08:55:00Z"
    }
  }
  ```

### 11. Get Chat History Logs
- **Route**: `GET /api/chat/:datasetId/history`
- **Description**: Retrieves user and assistant conversational history logs for a dataset.
- **Response (200 OK)**:
  ```json
  {
    "success": true,
    "message": "Chat history retrieved successfully",
    "data": [
      {
        "role": "user",
        "message": "What is the category performance like?",
        "createdAt": "..."
      },
      {
        "role": "assistant",
        "message": "AI advice...",
        "createdAt": "..."
      }
    ]
  }
  ```

## Report Generation & Management (Protected Routes)
*All routes below require `Authorization: Bearer <token>` header.*

### 12. Generate PDF Report
- **Route**: `POST /api/reports/:datasetId/generate`
- **Description**: Synthesizes real dataset cleaning metrics, column profiles, recommended charts, and saved AI consulting insights into a professional PDF document.
- **Validation**: Requires `dataset.analysisStatus === 'completed'` and existing `AIInsight` document.
- **Response (201 Created)**:
  ```json
  {
    "success": true,
    "message": "Report generated successfully",
    "data": {
      "reportId": "6a6429f551a620822eb93988",
      "reportTitle": "Executive Analysis Report - sales_q2.csv",
      "fileName": "InsightIQ_Report_sales_q2_1770710400000.pdf",
      "fileSize": 18450,
      "generatedAt": "2026-08-10T08:10:00.000Z",
      "downloadUrl": "/api/reports/download/6a6429f551a620822eb93988"
    }
  }
  ```

### 13. Get Saved Reports for Dataset
- **Route**: `GET /api/reports/:datasetId`
- **Description**: Retrieves historical PDF reports generated for the specified dataset and current user.
- **Response (200 OK)**:
  ```json
  {
    "success": true,
    "message": "Reports retrieved successfully",
    "data": [
      {
        "reportId": "6a6429f551a620822eb93988",
        "_id": "6a6429f551a620822eb93988",
        "reportTitle": "Executive Analysis Report - sales_q2.csv",
        "fileName": "InsightIQ_Report_sales_q2_1770710400000.pdf",
        "fileSize": 18450,
        "status": "generated",
        "generatedAt": "2026-08-10T08:10:00.000Z",
        "downloadUrl": "/api/reports/download/6a6429f551a620822eb93988"
      }
    ]
  }
  ```

### 14. Download PDF Report File
- **Route**: `GET /api/reports/download/:reportId`
- **Description**: Streams the generated PDF binary file securely to the client as an attachment.
- **Response (200 OK)**: Binary stream (`Content-Type: application/pdf`, `Content-Disposition: attachment; filename="..."`).

### 15. Delete PDF Report
- **Route**: `DELETE /api/reports/:reportId`
- **Description**: Permanently purges the PDF file from the server storage and deletes the database report document.
- **Response (200 OK)**:
  ```json
  {
    "success": true,
    "message": "Report deleted successfully",
    "data": {
      "reportId": "6a6429f551a620822eb93988"
    }
  }
  ```
