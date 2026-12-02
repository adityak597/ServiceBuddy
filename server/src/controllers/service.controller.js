import mongoose from 'mongoose';
import Service from '../models/service.model.js';

/**
 * @desc    Get all active services (with optional category filter)
 * @route   GET /api/services
 */
export const getServices = async (req, res) => {
  try {
    // Check if database is connected before querying
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        success: false,
        message: 'Database connection unavailable',
        error: 'MongoDB is disconnected. Please ensure your current IP address is whitelisted in MongoDB Atlas Network Access.',
      });
    }

    const { category } = req.query;
    const filter = { isActive: true };

    if (category && category !== 'All') {
      filter.category = category;
    }

    const services = await Service.find(filter).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: services.length,
      data: services,
    });
  } catch (error) {
    console.error('Error in getServices:', error.message);
    const isNetworkOrAuth =
      error.message.includes('SSL') ||
      error.message.includes('alert') ||
      error.message.includes('buffering') ||
      error.message.includes('timed out');

    res.status(500).json({
      success: false,
      message: 'Failed to retrieve services',
      error: isNetworkOrAuth
        ? 'Database connection dropped. Please ensure your current IP address is added in MongoDB Atlas Network Access.'
        : error.message,
    });
  }
};

/**
 * @desc    Get a single service by ID
 * @route   GET /api/services/:id
 */
export const getServiceById = async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        success: false,
        message: 'Database connection unavailable',
        error: 'MongoDB is disconnected. Please ensure your current IP address is whitelisted in MongoDB Atlas Network Access.',
      });
    }

    const { id } = req.params;

    // Validate MongoDB ObjectId format
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid service ID format',
      });
    }

    const service = await Service.findById(id);

    if (!service) {
      return res.status(404).json({
        success: false,
        message: 'Service not found',
      });
    }

    res.status(200).json({
      success: true,
      data: service,
    });
  } catch (error) {
    console.error('Error in getServiceById:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve service',
      error: error.message,
    });
  }
};

/**
 * @desc    Create a new service
 * @route   POST /api/services
 */
export const createService = async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        success: false,
        message: 'Database connection unavailable',
        error: 'MongoDB is disconnected. Please ensure your current IP address is whitelisted in MongoDB Atlas Network Access.',
      });
    }

    const { name, description, category, price, durationMinutes } = req.body;

    // Basic required field validation
    if (!name || !description || !category || price === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields: name, description, category, and price',
      });
    }

    // Create and save new service
    const service = new Service({
      name,
      description,
      category,
      price: Number(price),
      durationMinutes: durationMinutes ? Number(durationMinutes) : 60,
    });

    const savedService = await service.save();

    res.status(201).json({
      success: true,
      message: 'Service created successfully!',
      data: savedService,
    });
  } catch (error) {
    console.error('Error in createService:', error.message);

    // Handle Mongoose validation errors nicely
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation Error',
        errors: messages,
      });
    }

    res.status(500).json({
      success: false,
      message: 'Failed to create service',
      error: error.message,
    });
  }
};
