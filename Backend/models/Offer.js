import mongoose from 'mongoose';

const offerSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    timeLabel: {
      type: String,
      default: 'Dzisiaj',
    },
    unread: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

export const Offer = mongoose.model('Offer', offerSchema);