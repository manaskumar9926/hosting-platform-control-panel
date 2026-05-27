import mongoose from 'mongoose';
import { DEPLOYMENT_STATUS } from '../constants/deploymentStatus.js';

const deploymentSchema = new mongoose.Schema(
  {
    clientName: {
      type: String,
      required: true,
      trim: true
    },
    domain: {
      type: String,
      required: true,
      trim: true
    },
    image: {
      type: String,
      required: true,
      trim: true
    },
    status: {
      type: String,
      enum: Object.values(DEPLOYMENT_STATUS),
      default: DEPLOYMENT_STATUS.PENDING
    },
    logs: {
      type: [String],
      default: []
    }
  },
  { timestamps: true }
);

export const Deployment = mongoose.model('Deployment', deploymentSchema);
