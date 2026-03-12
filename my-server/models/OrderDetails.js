const mongoose = require('mongoose');

const orderDetailsSchema = new mongoose.Schema(
  {
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      required: true,
    },
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
    unitPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    discount: {
      type: Number,
      default: 0,
      min: 0,
    },
    subtotal: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

// Auto-calculate subtotal before saving
orderDetailsSchema.pre('save', function (next) {
  this.subtotal = this.quantity * this.unitPrice * (1 - this.discount / 100);
  next();
});

module.exports = mongoose.model('OrderDetails', orderDetailsSchema);
