import { apiRequest } from './api';

const insightService = {
  // POST /api/insights/:datasetId/generate - Generate operations insights
  generateAIInsights: async (datasetId) => {
    return await apiRequest(`/insights/${datasetId}/generate`, {
      method: 'POST'
    });
  },

  // GET /api/insights/:datasetId - Fetch saved operations insights
  getAIInsights: async (datasetId) => {
    return await apiRequest(`/insights/${datasetId}`, {
      method: 'GET'
    });
  }
};

export default insightService;
