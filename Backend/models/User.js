import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    companyName: {
      type: String,
      required: true,
      trim: true,
    },
    firstName: {
      type: String,
      required: true,
      trim: true,
    },
    lastName: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
    },
    discount: {
      type: String,
      default: '-15%',
    },
  },
  { timestamps: true }
);

export const User = mongoose.model('User', userSchema);