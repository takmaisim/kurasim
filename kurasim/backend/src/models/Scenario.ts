import mongoose, { Document, Schema } from 'mongoose';

export interface ICalculationInput {
  price: number;
  totalCash: number;
  operationRate: number;
  deliverMonth: number;
  deliverThresholdPercent: number;
  totalVadeMonths: number;
  operationPaidUpfront: boolean;
}

export interface ICalculationResult {
  deliverTarget: number;
  cashAfterOperation: number;
  deliverPrepaidNeeded: number;
  monthlyPreDeliver: number;
  financedAmount: number;
  monthsRemaining: number;
  monthlyPostDeliver: number;
  paymentSchedule: Array<{
    month: number;
    amount: number;
    cumulative: number;
    type: 'pre-delivery' | 'post-delivery';
  }>;
}

export interface IScenario extends Document {
  user: mongoose.Types.ObjectId;
  name: string;
  inputs: ICalculationInput;
  results: ICalculationResult;
  isSaved: boolean;
}

const calculationInputSchema = new Schema<ICalculationInput>({
  price: { type: Number, required: true, min: 0 },
  totalCash: { type: Number, required: true, min: 0 },
  operationRate: { type: Number, required: true, min: 0 },
  deliverMonth: { type: Number, required: true, min: 1 },
  deliverThresholdPercent: { type: Number, required: true, min: 0, max: 100 },
  totalVadeMonths: { type: Number, required: true, min: 1 },
  operationPaidUpfront: { type: Boolean, required: true }
});

const paymentScheduleSchema = new Schema({
  month: { type: Number, required: true },
  amount: { type: Number, required: true },
  cumulative: { type: Number, required: true },
  type: { type: String, enum: ['pre-delivery', 'post-delivery'], required: true }
});

const calculationResultSchema = new Schema<ICalculationResult>({
  deliverTarget: { type: Number, required: true },
  cashAfterOperation: { type: Number, required: true },
  deliverPrepaidNeeded: { type: Number, required: true },
  monthlyPreDeliver: { type: Number, required: true },
  financedAmount: { type: Number, required: true },
  monthsRemaining: { type: Number, required: true },
  monthlyPostDeliver: { type: Number, required: true },
  paymentSchedule: [paymentScheduleSchema]
});

const scenarioSchema = new Schema<IScenario>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    name: {
      type: String,
      required: [true, 'Please add a scenario name'],
      trim: true,
      maxlength: [100, 'Name cannot be more than 100 characters']
    },
    inputs: calculationInputSchema,
    results: calculationResultSchema,
    isSaved: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

// Index for user scenarios
scenarioSchema.index({ user: 1, createdAt: -1 });

export default mongoose.model<IScenario>('Scenario', scenarioSchema);