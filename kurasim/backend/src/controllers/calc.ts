import { Request, Response, NextFunction } from 'express';
import { calculateKurasiz, validateCalculationInput } from '../utils/calculation';

export const calculate = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const validatedInputs = validateCalculationInput(req.body);
    const results = calculateKurasiz(validatedInputs);

    res.json({
      success: true,
      data: {
        inputs: validatedInputs,
        results
      }
    });
  } catch (error) {
    next(error);
  }
};