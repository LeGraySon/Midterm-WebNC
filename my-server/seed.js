const mongoose = require('mongoose');

// Import all models
const Category    = require('./models/Category');
const Product     = require('./models/Product');
const Employee    = require('./models/Employee');
const Customer    = require('./models/Customer');
const Order       = require('./models/Order');
const OrderDetails = require('./models/OrderDetails');

const MONGO_URI = 'mongodb://localhost:27017/mickey_store';

async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log('Connected to MongoDB: mickey_store');

  // Clear all collections before seeding
  await Promise.all([
    Category.deleteMany({}),
    Product.deleteMany({}),
    Employee.deleteMany({}),
    Customer.deleteMany({}),
    Order.deleteMany({}),
    OrderDetails.deleteMany({}),
  ]);
  console.log('Cleared all collections.');

  // ── 1. CATEGORIES ────────────────────────────────────────────────────────────
  const categories = await Category.insertMany([
    { name: 'Laptop',      description: 'Máy tính xách tay',        slug: 'laptop'      },
    { name: 'Smartphone',  description: 'Điện thoại thông minh',    slug: 'smartphone'  },
    { name: 'Tablet',      description: 'Máy tính bảng',            slug: 'tablet'      },
    { name: 'Headphones',  description: 'Tai nghe & âm thanh',      slug: 'headphones'  },
    { name: 'Accessories', description: 'Phụ kiện điện tử',         slug: 'accessories' },
  ]);
  console.log(`Inserted ${categories.length} categories.`);

  // ── 2. PRODUCTS ──────────────────────────────────────────────────────────────
  const products = await Product.insertMany([
    {
      name: 'Dell XPS 15',
      price: 35000000,
      model: 'XPS-9530',
      madeBy: 'Dell',
      category: categories[0]._id,
      description: 'Laptop cao cấp màn hình OLED 15.6"',
      stock: 20,
      imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/f/f5/DELL_XPS_13_and_15_%2837750875621%29.jpg',
    },
    {
      name: 'MacBook Pro 14"',
      price: 52000000,
      model: 'MBP-M3-14',
      madeBy: 'Apple',
      category: categories[0]._id,
      description: 'Laptop Apple chip M3 Pro',
      stock: 15,
      imageUrl: 'https://www.apple.com/newsroom/images/2023/10/apple-unveils-new-macbook-pro-featuring-m3-chips/article/Apple-MacBook-Pro-2up-231030_Full-Bleed-Image.jpg.large.jpg',
    },
    {
      name: 'iPhone 15 Pro',
      price: 28000000,
      model: 'A3101',
      madeBy: 'Apple',
      category: categories[1]._id,
      description: 'Flagship Apple với chip A17 Pro',
      stock: 50,
      imageUrl: 'https://www.apple.com/newsroom/images/2023/09/apple-unveils-iphone-15-pro-and-iphone-15-pro-max/article/Apple-iPhone-15-Pro-lineup-color-lineup-230912_big.jpg.large.jpg',
    },
    {
      name: 'Samsung Galaxy S24',
      price: 22000000,
      model: 'SM-S921B',
      madeBy: 'Samsung',
      category: categories[1]._id,
      description: 'Flagship Android với AI on-device',
      stock: 40,
      imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/f/fe/Samsung_Galaxy_s24_series.jpg',
    },
    {
      name: 'iPad Pro 11"',
      price: 24000000,
      model: 'MVVD3ZA/A',
      madeBy: 'Apple',
      category: categories[2]._id,
      description: 'Máy tính bảng chuyên nghiệp chip M4',
      stock: 25,
      imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/7/70/Apple_iPad_Pro_11.jpg',
    },
    {
      name: 'Sony WH-1000XM5',
      price: 7500000,
      model: 'WH-1000XM5',
      madeBy: 'Sony',
      category: categories[3]._id,
      description: 'Tai nghe chống ồn cao cấp',
      stock: 30,
      imageUrl: 'https://d1ncau8tqf99kp.cloudfront.net/converted/111295_original_local_1200x1050_v3_converted.webp',
    },
    {
      name: 'USB-C Hub 7-in-1',
      price: 650000,
      model: 'HUB-7C-BK',
      madeBy: 'Ugreen',
      category: categories[4]._id,
      description: 'Hub mở rộng cổng kết nối USB-C',
      stock: 100,
      imageUrl: 'https://us.ugreen.com/cdn/shop/products/ugreen-6-in-1-usb-c-hub-857339.png?v=1692790949&width=720',
    },
  ]);
  console.log(`Inserted ${products.length} products.`);

  // ── 3. EMPLOYEES ─────────────────────────────────────────────────────────────
  const employees = await Employee.insertMany([
    { name: 'Nguyễn Văn An',   email: 'an.nguyen@mickey.store',   phone: '0901000001', position: 'Manager',    salary: 25000000, hireDate: new Date('2022-01-10') },
    { name: 'Trần Thị Bình',   email: 'binh.tran@mickey.store',   phone: '0901000002', position: 'Sales',      salary: 12000000, hireDate: new Date('2022-03-15') },
    { name: 'Lê Quang Cường',  email: 'cuong.le@mickey.store',    phone: '0901000003', position: 'Warehouse',  salary: 10000000, hireDate: new Date('2022-06-01') },
    { name: 'Phạm Thị Dung',   email: 'dung.pham@mickey.store',   phone: '0901000004', position: 'Accountant', salary: 15000000, hireDate: new Date('2023-01-20') },
    { name: 'Hoàng Minh Em',   email: 'em.hoang@mickey.store',    phone: '0901000005', position: 'Support',    salary: 11000000, hireDate: new Date('2023-04-05') },
  ]);
  console.log(`Inserted ${employees.length} employees.`);

  // ── 4. CUSTOMERS ─────────────────────────────────────────────────────────────
  const customers = await Customer.insertMany([
    { name: 'Vũ Thị Hoa',      email: 'hoa.vu@gmail.com',        phone: '0912000001', address: '12 Lê Lợi, Hà Nội',           isVIP: true,  totalSpent: 75000000 },
    { name: 'Đỗ Văn Kiên',     email: 'kien.do@gmail.com',       phone: '0912000002', address: '45 Trần Hưng Đạo, TP.HCM',    isVIP: true,  totalSpent: 52000000 },
    { name: 'Ngô Thị Lan',     email: 'lan.ngo@gmail.com',       phone: '0912000003', address: '78 Nguyễn Huệ, Đà Nẵng',      isVIP: false, totalSpent: 3500000  },
    { name: 'Bùi Quốc Minh',   email: 'minh.bui@gmail.com',      phone: '0912000004', address: '22 Đinh Tiên Hoàng, Cần Thơ', isVIP: false, totalSpent: 1200000  },
    { name: 'Trịnh Thanh Nga', email: 'nga.trinh@gmail.com',     phone: '0912000005', address: '99 Bà Triệu, Hải Phòng',      isVIP: false, totalSpent: 800000   },
  ]);
  console.log(`Inserted ${customers.length} customers.`);

  // ── 5. ORDERS ────────────────────────────────────────────────────────────────
  const orders = await Order.insertMany([
    { customer: customers[0]._id, employee: employees[1]._id, orderDate: new Date('2026-01-05'), status: 'Delivered', totalAmount: 52000000, discount: 2600000, finalAmount: 49400000 },
    { customer: customers[1]._id, employee: employees[1]._id, orderDate: new Date('2026-01-18'), status: 'Delivered', totalAmount: 28000000, discount: 1400000, finalAmount: 26600000 },
    { customer: customers[2]._id, employee: employees[4]._id, orderDate: new Date('2026-02-10'), status: 'Shipped',   totalAmount: 7500000,  discount: 0,        finalAmount: 7500000  },
    { customer: customers[3]._id, employee: employees[4]._id, orderDate: new Date('2026-02-20'), status: 'Processing',totalAmount: 650000,   discount: 0,        finalAmount: 650000   },
    { customer: customers[4]._id, employee: employees[1]._id, orderDate: new Date('2026-03-01'), status: 'Pending',   totalAmount: 22000000, discount: 0,        finalAmount: 22000000 },
  ]);
  console.log(`Inserted ${orders.length} orders.`);

  // ── 6. ORDER DETAILS ─────────────────────────────────────────────────────────
  const orderDetails = await OrderDetails.insertMany([
    // Order 1: MacBook Pro 14"
    { order: orders[0]._id, product: products[1]._id, quantity: 1, unitPrice: 52000000, discount: 5, subtotal: 49400000 },
    // Order 2: iPhone 15 Pro
    { order: orders[1]._id, product: products[2]._id, quantity: 1, unitPrice: 28000000, discount: 5, subtotal: 26600000 },
    // Order 3: Sony WH-1000XM5
    { order: orders[2]._id, product: products[5]._id, quantity: 1, unitPrice: 7500000,  discount: 0, subtotal: 7500000  },
    // Order 4: USB-C Hub x2
    { order: orders[3]._id, product: products[6]._id, quantity: 2, unitPrice: 325000,   discount: 0, subtotal: 650000   },
    // Order 5: Samsung Galaxy S24
    { order: orders[4]._id, product: products[3]._id, quantity: 1, unitPrice: 22000000, discount: 0, subtotal: 22000000 },
    // Extra detail for order 1: USB-C Hub
    { order: orders[0]._id, product: products[6]._id, quantity: 1, unitPrice: 650000,   discount: 0, subtotal: 650000   },
  ]);
  console.log(`Inserted ${orderDetails.length} order details.`);

  console.log('\n✅ Seed completed successfully!');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed error:', err);
  mongoose.disconnect();
});


