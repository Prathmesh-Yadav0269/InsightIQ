import { apiRequest } from './api';

const datasetService = {
  // POST /api/datasets/upload - Upload file using FormData
  uploadDataset: async (file) => {
    const formData = new FormData();
    formData.append('file', file);

    return await apiRequest('/datasets/upload', {
      method: 'POST',
      body: formData
    });
  },

  // GET /api/datasets - List user's datasets
  getDatasets: async () => {
    return await apiRequest('/datasets', {
      method: 'GET'
    });
  },

  // GET /api/datasets/:id/preview - Get single dataset preview
  getDatasetPreview: async (datasetId) => {
    return await apiRequest(`/datasets/${datasetId}/preview`, {
      method: 'GET'
    });
  },

  // POST /api/datasets/:id/analyze - Run analysis engine
  analyzeDataset: async (datasetId) => {
    return await apiRequest(`/datasets/${datasetId}/analyze`, {
      method: 'POST'
    });
  },

  // GET /api/datasets/:id/summary - Get dataset analysis results
  getDatasetSummary: async (datasetId) => {
    return await apiRequest(`/datasets/${datasetId}/summary`, {
      method: 'GET'
    });
  },

  // DELETE /api/datasets/:id - Remove dataset
  deleteDataset: async (datasetId) => {
    return await apiRequest(`/datasets/${datasetId}`, {
      method: 'DELETE'
    });
  }
};

export default datasetService;
