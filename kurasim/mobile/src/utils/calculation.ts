import { CalculationInput, CalculationResult, PaymentScheduleItem } from '../services/scenarioService';

export class CalculationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'CalculationError';
  }
}

/**
 * Client-side calculation logic (mirrors backend)
 */
export const calculateKurasiz = (inputs: CalculationInput): CalculationResult => {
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
    
    const paymentSchedule: PaymentScheduleItem[] = Array.from({ length: totalVadeMonths }, (_, i) => ({
      month: i + 1,
      amount: monthlyPayment,
      cumulative: monthlyPayment * (i + 1),
      type: 'post-delivery'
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
  const paymentSchedule: PaymentScheduleItem[] = [];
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
 * Format currency for display
 */
export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

/**
 * Format percentage for display
 */
export const formatPercentage = (value: number): string => {
  return `${value.toFixed(1)}%`;
};