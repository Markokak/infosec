// Run:  npm run seed          -> creates the admin account + sample products (only if none yet)
//       npm run seed:reset    -> wipes products and orders, then re-creates the samples
require('dotenv').config();

const bcrypt = require('bcryptjs');
const connectDB = require('./config/db');
const User = require('./models/User');
const Product = require('./models/Product');
const Order = require('./models/Order');

// Add images to client/public/images/ using the exact filenames below.
const PRODUCTS = [
  { name: 'Budol Oversized Tee', price: 499, stock: 40, image: 'tshirt.png', categories: ['Essentials', 'Best sellers'], description: 'Soft, breathable oversized cotton tee.' },
  { name: 'Everyday Tote Bag', price: 349, stock: 30, image: 'tote-bag.png', categories: ['Essentials', 'New arrivals'], description: 'A sturdy tote bag for everyday use.' },
  { name: 'Classic Dad Cap', price: 299, stock: 50, image: 'cap.png', categories: ['Essentials', 'Deals'], description: 'An adjustable cap that goes with any outfit.' },
  { name: 'Wireless Earbuds', price: 799, stock: 25, image: 'earbuds.png', categories: ['New arrivals', 'Best sellers'], description: 'Bluetooth earbuds na may charging case.' },
  { name: 'Steel Tumbler 750ml', price: 599, stock: 35, image: 'tumbler.png', categories: ['Essentials', 'Gifts'], description: 'Stainless steel tumbler that keeps drinks hot or cold for hours.' },
  { name: 'Urban Sling Bag', price: 449, stock: 20, image: 'sling-bag.png', categories: ['New arrivals', 'Deals'], description: 'Compact sling bag para sa essentials mo.' },
  { name: 'Phone Case Bundle', price: 199, stock: 60, image: 'phone-case.png', categories: ['Bundles', 'Deals'], description: 'A set of phone cases at a great price.' },
  { name: 'Desk Lamp Mini', price: 649, stock: 15, image: 'desk-lamp.png', categories: ['Gifts', 'Best sellers'], description: 'A compact lamp for your study desk.' },
];

(async () => {
  try {
    await connectDB();

    // admin account
    const email = (process.env.ADMIN_EMAIL || 'admin@budolz.com').toLowerCase();
    const password = process.env.ADMIN_PASSWORD || 'admin123';
    const existing = await User.findOne({ email });
    if (existing) {
      console.log(`Admin already exists: ${email}`);
    } else {
      await User.create({ name: 'BUDOLZ Admin', email, password: await bcrypt.hash(password, 10), role: 'admin' });
      console.log(`Admin created -> ${email} / ${password}`);
    }

    // sample products
    if (process.argv.includes('--reset')) {
      await Product.deleteMany({});
      await Order.deleteMany({});
      console.log('Products and orders cleared');
    }
    if ((await Product.countDocuments()) === 0) {
      await Product.insertMany(PRODUCTS);
      console.log(`Inserted ${PRODUCTS.length} sample products`);
    } else {
      console.log('Products already exist - skipped (use "npm run seed:reset" to start over)');
    }
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    process.exit();
  }
})();
