import mongoose from 'mongoose';

const savingsTransactionSchema = new mongoose.Schema(
  {
    amount: {
      type: Number,
      required: [true, 'Deposit amount in INR is required'],
      min: [1, 'Amount must be at least ₹1'],
    },
    date: {
      type: Date,
      required: [true, 'Transaction date is required'],
    },
    dateKey: {
      type: String,
      required: [true, 'IST date key (YYYY-MM-DD) is required'],
      match: [/^\d{4}-\d{2}-\d{2}$/, 'dateKey must be YYYY-MM-DD'],
      index: true,
    },
    savingsBox: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SavingsBox',
      required: [true, 'Savings box is required'],
      index: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: [250, 'Description cannot exceed 250 characters'],
    },
  },
  {
    timestamps: true,
  }
);

savingsTransactionSchema.index({ dateKey: -1, createdAt: -1 });

const SavingsTransaction = mongoose.model('SavingsTransaction', savingsTransactionSchema);
export default SavingsTransaction;
