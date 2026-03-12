const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      trim: true,
    },
    address: {
      type: String,
      default: '',
    },
    isVIP: {
      type: Boolean,
      default: false,
    },
    totalSpent: {
      type: Number,
      default: 0,
      min: 0,
    },
    joinDate: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Automatically set isVIP = true when totalSpent >= 5,000,000 VND
customerSchema.pre('save', function (next) {
  if (this.totalSpent >= 5000000) {
    this.isVIP = true;
  }
  next();
});

module.exports = mongoose.model('Customer', customerSchema);
