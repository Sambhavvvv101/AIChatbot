import mongoose from 'mongoose';

const moodEntrySchema = new mongoose.Schema(
  {
    sessionId: {
      type: String,
      default: 'default-session',
      index: true,
    },
    message: {
      type: String,
      required: true,
      trim: true,
    },
    sentiment: {
      type: String,
      enum: ['positive', 'neutral', 'negative'],
      required: true,
    },
    emotion: {
      type: String,
      required: true,
      trim: true,
    },
    suggestion: {
      type: String,
      required: true,
      trim: true,
    },
    reply: {
      type: String,
      required: true,
      trim: true,
    },
    riskLevel: {
      type: String,
      enum: ['low', 'moderate', 'high'],
      default: 'low',
    },
    flags: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

export const MoodEntry = mongoose.model('MoodEntry', moodEntrySchema);
