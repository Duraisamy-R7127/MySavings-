import mongoose from 'mongoose';

const savingsGoalSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Goal title is required'],
      trim: true,
      maxlength: [80, 'Goal title cannot exceed 80 characters'],
    },
    type: {
      type: String,
      enum: ['daily', 'weekly', 'monthly', 'yearly', 'custom'],
      required: [true, 'Goal type is required'],
    },
    targetAmount: {
      type: Number,
      required: [true, 'Target amount in INR is required'],
      min: [1, 'Target amount must be at least ₹1'],
    },
    startDateKey: {
      type: String,
      default: null,
    },
    endDateKey: {
      type: String,
      default: null,
    },
    colorTheme: {
      type: String,
      default: 'cyan-blue',
    },
    savingsBox: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SavingsBox',
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

const SavingsGoal = mongoose.model('SavingsGoal', savingsGoalSchema);
export default SavingsGoal;
