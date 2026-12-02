const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Product name is required'], trim: true },
    price: { type: Number, required: [true, 'Price is required'], min: [0, 'Price cannot be negative'] },
    stock: { type: Number, default: 0, min: [0, 'Stock cannot be negative'] },
    // Filename inside client/public/images (e.g. "tshirt.png") or a full image URL
    image: { type: String, default: 'placeholder.svg', trim: true },
    description: { type: String, default: '', trim: true },
    // Essentials, New arrivals, Best sellers, Deals, Bundles, Gifts
    categories: { type: [String], default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Product', productSchema);
