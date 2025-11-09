import mongoose, { Document, Schema } from 'mongoose';

export interface ILead extends Document {
  name: string;
  email: string;
  phone?: string;
  company?: string;
  message?: string;
  consent: boolean;
  source: 'web' | 'mobile';
}

const leadSchema = new Schema<ILead>(
  {
    name: {
      type: String,
      required: [true, 'Please add a name'],
      trim: true,
      maxlength: [50, 'Name cannot be more than 50 characters']
    },
    email: {
      type: String,
      required: [true, 'Please add an email'],
      lowercase: true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
        'Please add a valid email'
      ]
    },
    phone: {
      type: String,
      trim: true
    },
    company: {
      type: String,
      trim: true,
      maxlength: [100, 'Company name cannot be more than 100 characters']
    },
    message: {
      type: String,
      maxlength: [500, 'Message cannot be more than 500 characters']
    },
    consent: {
      type: Boolean,
      required: true,
      validate: {
        validator: function(v: boolean) {
          return v === true;
        },
        message: 'Consent is required'
      }
    },
    source: {
      type: String,
      enum: ['web', 'mobile'],
      required: true
    }
  },
  {
    timestamps: true
  }
);

export default mongoose.model<ILead>('Lead', leadSchema);