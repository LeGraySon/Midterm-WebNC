const mongoose = require('mongoose');
const Product = require('./models/Product');

const MONGO_URI = 'mongodb://localhost:27017/mickey_store';

const imageMap = [
  { name: 'Dell XPS 15',         imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/f/f5/DELL_XPS_13_and_15_%2837750875621%29.jpg' },
  { name: 'MacBook Pro 14"',     imageUrl: 'https://www.apple.com/newsroom/images/2023/10/apple-unveils-new-macbook-pro-featuring-m3-chips/article/Apple-MacBook-Pro-2up-231030_Full-Bleed-Image.jpg.large.jpg' },
  { name: 'iPhone 15 Pro',       imageUrl: 'https://www.apple.com/newsroom/images/2023/09/apple-unveils-iphone-15-pro-and-iphone-15-pro-max/article/Apple-iPhone-15-Pro-lineup-color-lineup-230912_big.jpg.large.jpg' },
  { name: 'Samsung Galaxy S24',  imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/f/fe/Samsung_Galaxy_s24_series.jpg' },
  { name: 'iPad Pro 11"',        imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/7/70/Apple_iPad_Pro_11.jpg' },
  { name: 'Sony WH-1000XM5',     imageUrl: 'https://d1ncau8tqf99kp.cloudfront.net/converted/111295_original_local_1200x1050_v3_converted.webp' },
  { name: 'USB-C Hub 7-in-1',    imageUrl: 'https://us.ugreen.com/cdn/shop/products/ugreen-6-in-1-usb-c-hub-857339.png?v=1692790949&width=720' },
];

async function run() {
  await mongoose.connect(MONGO_URI);

  const ops = imageMap.map(({ name, imageUrl }) => ({
    updateOne: {
      filter: { name },
      update: { $set: { imageUrl } },
    },
  }));

  const result = await Product.bulkWrite(ops, { ordered: false });
  console.log(`Updated imageUrl for ${result.modifiedCount} products.`);

  const names = imageMap.map((i) => i.name);
  const found = await Product.find({ name: { $in: names } }, 'name');
  const foundSet = new Set(found.map((d) => d.name));
  const missing = names.filter((n) => !foundSet.has(n));

  if (missing.length > 0) {
    console.log('Not found:', missing.join(', '));
  }

  await mongoose.disconnect();
}

run().catch((err) => {
  console.error('Update error:', err);
  mongoose.disconnect();
  process.exitCode = 1;
});
