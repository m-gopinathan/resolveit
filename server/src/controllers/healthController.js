import mongoose from 'mongoose';
import { env } from '../config/env.js';

const READY_STATE_LABELS = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

/**
 * Returns API and database health status.
 */
export const getHealth = (_req, res) => {
  const readyState = mongoose.connection.readyState;

  res.status(200).json({
    success: true,
    status: 'ok',
    service: 'ResolveIT API',
    environment: env.nodeEnv,
    timestamp: new Date().toISOString(),
    database: {
      state: READY_STATE_LABELS[readyState] || 'unknown',
    },
  });
};
