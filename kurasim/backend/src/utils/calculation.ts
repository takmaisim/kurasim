import { ICalculationInput, ICalculationResult } from '../models/Scenario';

export class CalculationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'CalculationError';
  }
}

/**
 * Core KuraSim calculation logic
 */
export const calculateKurasiz = (inputs: ICalculationInput): ICalculationResult => {
  const {
    price,
    totalCash,
    operationRate,
    deliverMonth,
    deliverThresholdPercent,
    totalVadeMonths,
    operationPaidUpfront
  } = inputs;

  // Validate basic constraints
  if (price <= 0) throw new CalculationError('Price must be greater than 0');
  if (totalCash < 0) throw new CalculationError('Total cash cannot be negative');
  if (deliverMonth >= totalVadeMonths) {
    throw new CalculationError('Delivery month must be less than total vade months');
  }

  // Calculate operation cost
  const operationCost = price * (operationRate / 100);
  
  // Calculate cash after operation
  let cashAfterOperation = totalCash;
  if (operationPaidUpfront) {
    cashAfterOperation = totalCash - operationCost;
    if (cashAfterOperation < 0) {
      throw new CalculationError('Insufficient cash to pay operation upfront');
    }
  }

  // Calculate delivery target
  const deliverTarget = price * (deliverThresholdPercent / 100);

  // Check if immediate delivery is possible
  if (cashAfterOperation >= deliverTarget) {
    const financedAmount = price - cashAfterOperation;
    const monthlyPayment = financedAmount / totalVadeMonths;
    
    const paymentSchedule = Array.from({ length: totalVadeMonths }, (_, i) => ({
      month: i + 1,
      amount: monthlyPayment,
      cumulative: monthlyPayment * (i + 1),
      type: 'post-delivery' as const
    }));

    return {
      deliverTarget,
      cashAfterOperation,
      deliverPrepaidNeeded: 0,
      monthlyPreDeliver: 0,
      financedAmount,
      monthsRemaining: totalVadeMonths,
      monthlyPostDeliver: monthlyPayment,
      paymentSchedule
    };
  }

  // Calculate prepayment needed
  const deliverPrepaidNeeded = Math.max(0, deliverTarget - cashAfterOperation);
  const monthlyPreDeliver = Math.ceil(deliverPrepaidNeeded / deliverMonth);

  // Calculate financed amount
  let financedAmount = price;
  if (operationPaidUpfront) {
    financedAmount -= totalCash; // cash already reduced by operation cost
  } else {
    financedAmount += operationCost; // add operation cost to financed amount
    financedAmount -= totalCash; // subtract available cash
  }
  financedAmount -= monthlyPreDeliver * deliverMonth;

  if (financedAmount < 0) {
    financedAmount = 0;
  }

  // Calculate remaining months
  const monthsRemaining = totalVadeMonths - deliverMonth;
  if (monthsRemaining <= 0) {
    throw new CalculationError('No months remaining for post-delivery payments. Increase total vade months.');
  }

  const monthlyPostDeliver = financedAmount / monthsRemaining;

  // Generate payment schedule
  const paymentSchedule = [];
  let cumulative = 0;

  // Pre-delivery months
  for (let month = 1; month <= deliverMonth; month++) {
    cumulative += monthlyPreDeliver;
    paymentSchedule.push({
      month,
      amount: monthlyPreDeliver,
      cumulative,
      type: 'pre-delivery'
    });
  }

  // Post-delivery months
  for (let month = 1; month <= monthsRemaining; month++) {
    cumulative += monthlyPostDeliver;
    paymentSchedule.push({
      month: deliverMonth + month,
      amount: monthlyPostDeliver,
      cumulative,
      type: 'post-delivery'
    });
  }

  return {
    deliverTarget,
    cashAfterOperation,
    deliverPrepaidNeeded,
    monthlyPreDeliver,
    financedAmount,
    monthsRemaining,
    monthlyPostDeliver,
    paymentSchedule
  };
};

/**
 * Validate calculation inputs
 */
export const validateCalculationInput = (inputs: any): ICalculationInput => {
  const {
    price,
    totalCash,
    operationRate,
    deliverMonth,
    deliverThresholdPercent,
    totalVadeMonths,
    operationPaidUpfront
  } = inputs;

  if (typeof price !== 'number' || price <= 0) {
    throw new CalculationError('Valid price is required');
  }
  if (typeof totalCash !== 'number' || totalCash < 0) {
    throw new CalculationError('Valid total cash is required');
  }
  if (typeof operationRate !== 'number' || operationRate < 0 || operationRate > 100) {
    throw new CalculationError('Operation rate must be between 0 and 100');
  }
  if (typeof deliverMonth !== 'number' || deliverMonth < 1) {
    throw new CalculationError('Valid delivery month is required');
  }
  if (typeof deliverThresholdPercent !== 'number' || deliverThresholdPercent < 0 || deliverThresholdPercent > 100) {
    throw new CalculationError('Delivery threshold must be between 0 and 100');
  }
  if (typeof totalVadeMonths !== 'number' || totalVadeMonths < 1) {
    throw new CalculationError('Valid total vade months is required');
  }
  if (typeof operationPaidUpfront !== 'boolean') {
    throw new CalculationError('Operation paid upfront flag is required');
  }

  return {
    price,
    totalCash,
    operationRate,
    deliverMonth,
    deliverThresholdPercent,
    totalVadeMonths,
    operationPaidUpfront
  };
};