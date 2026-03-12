const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = process.env.PORT || 3000;
const MONGO_URI = 'mongodb://localhost:27017/mickey_store';

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Connect to MongoDB
mongoose
  .connect(MONGO_URI)
  .then(() => console.log('Connected to MongoDB: mickey_store'))
  .catch((err) => console.error('MongoDB connection error:', err));

// Routes
app.use('/api/auth',         require('./routes/auth'));
app.use('/api/categories',   require('./routes/categories'));
app.use('/api/products',     require('./routes/products'));
app.use('/api/employees',    require('./routes/employees'));
app.use('/api/customers',    require('./routes/customers'));
app.use('/api/orders',       require('./routes/orders'));
app.use('/api/orderdetails', require('./routes/orderDetails'));
app.use('/api/statistics',   require('./routes/statistics'));

app.get('/', (req, res) => {
  res.json({ message: 'Mickey Store API is running' });
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
