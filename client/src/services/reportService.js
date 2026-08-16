import api, { apiRequest } from './api';

const reportService = {
  // POST /api/reports/:datasetId/generate - Generate executive PDF report
  generateReport: async (datasetId) => {
    return await apiRequest(`/reports/${datasetId}/generate`, {
      method: 'POST'
    });
  },

  // GET /api/reports/:datasetId - List saved reports for dataset
  getReports: async (datasetId) => {
    return await apiRequest(`/reports/${datasetId}`, {
      method: 'GET'
    });
  },

  // GET /api/reports/download/:reportId - Download PDF binary as blob
  downloadReport: async (reportId, fileName = 'InsightIQ_Report.pdf') => {
    const token = localStorage.getItem('token');
    const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'}/reports/download/${reportId}`, {
      method: 'GET',
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      }
    });

    if (!response.ok) {
      throw new Error(`Failed to download report: ${response.statusText}`);
    }

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(link);
  },

  // DELETE /api/reports/:reportId - Delete report
  deleteReport: async (reportId) => {
    return await apiRequest(`/reports/${reportId}`, {
      method: 'DELETE'
    });
  }
};

export default reportService;
