const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    // snapshot, para hindi magbago ang lumang orders kapag inedit ang product
    name: String,
    price: Number,
    image: String,
    qty: { type: Number, min: 1 },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    items: [orderItemSchema],
    total: { type: Number, required: true },
    status: {
      type: String,
      enum: ['pending', 'processing', 'shipped', 'delivered', 'cancelled'],
      default: 'pending',
    },
    shipping: {
      fullName: String,
      phone: String,
      address: String,
    },
    paymentMethod: { type: String, default: 'Cash on Delivery' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);
