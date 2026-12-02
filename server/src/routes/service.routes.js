import express from 'express';
import {
  getServices,
  getServiceById,
  createService,
} from '../controllers/service.controller.js';

const router = express.Router();

// Route: /api/services
router.route('/')
  .get(getServices)
  .post(createService);

// Route: /api/services/:id
router.route('/:id')
  .get(getServiceById);

export default router;
