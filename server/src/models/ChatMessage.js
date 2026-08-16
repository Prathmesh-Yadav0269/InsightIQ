import mongoose from 'mongoose';

const chatMessageSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    dataset: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Dataset',
      required: true
    },
    role: {
      type: String,
      enum: ['user', 'assistant'],
      required: true
    },
    message: {
      type: String,
      required: true
    },
    evidence: {
      type: [String],
      default: []
    },
    limitations: {
      type: String,
      default: ''
    },
    modelUsed: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

// Indexing for faster history queries
chatMessageSchema.index({ user: 1, dataset: 1, createdAt: 1 });

const ChatMessage = mongoose.model('ChatMessage', chatMessageSchema);

export default ChatMessage;
