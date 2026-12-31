import mongoose from 'mongoose';

const savingsBoxSchema = new mongoose.Schema(
  {
    accountType: {
      type: String,
      enum: ['savings_box', 'indian_bank'],
      required: true,
      unique: true,
    },
    name: {
      type: String,
      required: [true, 'Account name is required'],
      trim: true,
      unique: true,
    },
    targetAmount: {
      type: Number,
      default: 0,
      min: [0, 'Target amount cannot be negative'],
    },
    currentBalance: {
      type: Number,
      default: 0,
      min: [0, 'Balance cannot be negative'],
    },
    colorTheme: {
      type: String,
      default: 'premium-teal',
      trim: true,
    },
    icon: {
      type: String,
      default: 'PiggyBank',
      trim: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: [200, 'Description cannot exceed 200 characters'],
    },
  },
  {
    timestamps: true,
  }
);

const SavingsBox = mongoose.model('SavingsBox', savingsBoxSchema);
export default SavingsBox;
