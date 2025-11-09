import { Request, Response, NextFunction } from 'express';
import Scenario from '../models/Scenario';
import { calculateKurasiz, validateCalculationInput } from '../utils/calculation';
import { AuthRequest } from '../middleware/auth';

export const getScenarios = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const scenarios = await Scenario.find({ user: req.user?._id })
      .sort({ createdAt: -1 })
      .select('-results.paymentSchedule');

    res.json({
      success: true,
      count: scenarios.length,
      data: scenarios
    });
  } catch (error) {
    next(error);
  }
};

export const getScenario = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const scenario = await Scenario.findOne({
      _id: req.params.id,
      user: req.user?._id
    });

    if (!scenario) {
      res.status(404).json({
        success: false,
        message: 'Scenario not found'
      });
      return;
    }

    res.json({
      success: true,
      data: scenario
    });
  } catch (error) {
    next(error);
  }
};

export const createScenario = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { name, inputs } = req.body;

    // Validate and calculate
    const validatedInputs = validateCalculationInput(inputs);
    const results = calculateKurasiz(validatedInputs);

    const scenario = await Scenario.create({
      user: req.user?._id,
      name,
      inputs: validatedInputs,
      results
    });

    res.status(201).json({
      success: true,
      data: scenario
    });
  } catch (error) {
    next(error);
  }
};

export const deleteScenario = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const scenario = await Scenario.findOneAndDelete({
      _id: req.params.id,
      user: req.user?._id
    });

    if (!scenario) {
      res.status(404).json({
        success: false,
        message: 'Scenario not found'
      });
      return;
    }

    res.json({
      success: true,
      message: 'Scenario deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};