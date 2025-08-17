const mongoose = require('mongoose');

const BlockchainConfigSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true
  },
  contractAddress: {
    type: String,
    required: true
  },
  networkId: {
    type: Number,
    default: 5777
  },
  deploymentDate: {
    type: Date,
    default: Date.now
  },
  active: {
    type: Boolean,
    default: true
  }
});

module.exports = mongoose.model('BlockchainConfig', BlockchainConfigSchema);