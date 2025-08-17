const mongoose = require('mongoose');

const investmentSchema = new mongoose.Schema({
  investorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  interestRate: {
    type: Number,
    required: true
  },
  duration: {
    type: Number,
    required: true // en mois
  },
  startDate: {
    type: Date,
    default: Date.now
  },
  endDate: {
    type: Date,
    required: true
  },
  status: {
    type: String,
    enum: ['active', 'completed', 'withdrawn'],
    default: 'active'
  },
  expectedReturn: {
    type: Number,
    required: true
  },
  currentReturn: {
    type: Number,
    default: 0
  },
  blockchainTxHash: {
    type: String // Hash de la transaction blockchain
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Investment', investmentSchema);