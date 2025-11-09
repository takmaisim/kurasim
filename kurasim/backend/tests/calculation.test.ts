import { calculateKurasiz, CalculationError } from '../src/utils/calculation';

describe('KuraSim Calculation', () => {
  test('should calculate basic scenario correctly', () => {
    const inputs = {
      price: 100000,
      totalCash: 20000,
      operationRate: 5,
      deliverMonth: 6,
      deliverThresholdPercent: 40,
      totalVadeMonths: 24,
      operationPaidUpfront: true
    };

    const result = calculateKurasiz(inputs);

    expect(result.deliverTarget).toBe(40000);
    expect(result.cashAfterOperation).toBe(15000); // 20000 - (100000 * 0.05)
    expect(result.deliverPrepaidNeeded).toBe(25000); // 40000 - 15000
    expect(result.monthlyPreDeliver).toBe(4167); // ceil(25000 / 6)
    expect(result.monthsRemaining).toBe(18); // 24 - 6
    expect(result.paymentSchedule).toHaveLength(24);
  });

  test('should handle immediate delivery when cash is sufficient', () => {
    const inputs = {
      price: 100000,
      totalCash: 50000,
      operationRate: 5,
      deliverMonth: 6,
      deliverThresholdPercent: 40,
      totalVadeMonths: 24,
      operationPaidUpfront: true
    };

    const result = calculateKurasiz(inputs);

    expect(result.deliverPrepaidNeeded).toBe(0);
    expect(result.monthlyPreDeliver).toBe(0);
    expect(result.paymentSchedule).toHaveLength(24);
    expect(result.paymentSchedule[0].type).toBe('post-delivery');
  });

  test('should throw error when months remaining is zero', () => {
    const inputs = {
      price: 100000,
      totalCash: 20000,
      operationRate: 5,
      deliverMonth: 24,
      deliverThresholdPercent: 40,
      totalVadeMonths: 24,
      operationPaidUpfront: true
    };

    expect(() => calculateKurasiz(inputs)).toThrow(CalculationError);
  });

  test('should handle operation cost added to financed amount', () => {
    const inputs = {
      price: 100000,
      totalCash: 20000,
      operationRate: 5,
      deliverMonth: 6,
      deliverThresholdPercent: 40,
      totalVadeMonths: 24,
      operationPaidUpfront: false
    };

    const result = calculateKurasiz(inputs);

    expect(result.cashAfterOperation).toBe(20000); // Cash not reduced
    expect(result.financedAmount).toBeGreaterThan(0);
  });
});