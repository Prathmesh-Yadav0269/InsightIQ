import { apiRequest } from './api';

const chatService = {
  // POST /api/chat/:datasetId - Ask user question and get AI response
  sendChatMessage: async (datasetId, message) => {
    return await apiRequest(`/chat/${datasetId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ message })
    });
  },

  // GET /api/chat/:datasetId/history - Fetch chronological chat messages log
  getChatHistory: async (datasetId) => {
    return await apiRequest(`/chat/${datasetId}/history`, {
      method: 'GET'
    });
  }
};

export default chatService;
