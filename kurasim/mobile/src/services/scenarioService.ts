import { api } from './api';

export interface CalculationInput {
  price: number;
  totalCash: number;
  operationRate: number;
  deliverMonth: number;
  deliverThresholdPercent: number;
  totalVadeMonths: number;
  operationPaidUpfront: boolean;
}

export interface PaymentScheduleItem {
  month: number;
  amount: number;
  cumulative: number;
  type: 'pre-delivery' | 'post-delivery';
}

export interface CalculationResult {
  deliverTarget: number;
  cashAfterOperation: number;
  deliverPrepaidNeeded: number;
  monthlyPreDeliver: number;
  financedAmount: number;
  monthsRemaining: number;
  monthlyPostDeliver: number;
  paymentSchedule: PaymentScheduleItem[];
}

export interface Scenario {
  _id: string;
  name: string;
  inputs: CalculationInput;
  results: CalculationResult;
  isSaved: boolean;
  createdAt: string;
  updatedAt: string;
}

export const scenarioService = {
  async calculate(inputs: CalculationInput): Promise<{ inputs: CalculationInput; results: CalculationResult }> {
    const response = await api.post('/calc', inputs);
    return response.data.data;
  },

  async saveScenario(name: string, inputs: CalculationInput, results: CalculationResult): Promise<Scenario> {
    const response = await api.post('/scenarios', {
      name,
      inputs,
      results,
    });
    return response.data.data;
  },

  async getScenarios(): Promise<Scenario[]> {
    const response = await api.get('/scenarios');
    return response.data.data;
  },

  async deleteScenario(id: string): Promise<void> {
    await api.delete(`/scenarios/${id}`);
  },
};