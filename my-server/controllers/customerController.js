const Customer = require('../models/Customer');

// VIP threshold (đồng bộ với Customer model pre-save hook)
const VIP_THRESHOLD = 5000000;

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/customers
// Query: ?isVIP=true|false
// ─────────────────────────────────────────────────────────────────────────────
exports.getAllCustomers = async (req, res) => {
  try {
    const { isVIP } = req.query;
    const filter = {};
    if (isVIP !== undefined) filter.isVIP = isVIP === 'true';

    const customers = await Customer.find(filter).sort({ totalSpent: -1 });
    res.json({ total: customers.length, data: customers });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/customers/vip?limit=5
// Trả về Top N khách hàng có totalSpent cao nhất
// ─────────────────────────────────────────────────────────────────────────────
exports.getTopVIPCustomers = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 5;
    const topCustomers = await Customer.find({ isVIP: true })
      .sort({ totalSpent: -1 })
      .limit(limit);

    res.json({
      message: `Top ${limit} VIP customers by total spending`,
      vipThreshold: VIP_THRESHOLD,
      total: topCustomers.length,
      data: topCustomers,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/customers/:id
// ─────────────────────────────────────────────────────────────────────────────
exports.getCustomerById = async (req, res) => {
  try {
    const cust = await Customer.findById(req.params.id);
    if (!cust) return res.status(404).json({ message: 'Customer not found' });
    res.json(cust);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/customers
// ─────────────────────────────────────────────────────────────────────────────
exports.createCustomer = async (req, res) => {
  try {
    const existing = await Customer.findOne({ email: req.body.email });
    if (existing) return res.status(409).json({ message: 'Email already registered' });

    const cust = new Customer(req.body);
    await cust.save(); // pre-save hook handles isVIP
    res.status(201).json(cust);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// PUT /api/customers/:id
// ─────────────────────────────────────────────────────────────────────────────
exports.updateCustomer = async (req, res) => {
  try {
    // Nếu update totalSpent, chạy qua pre-save để kiểm tra VIP
    const cust = await Customer.findById(req.params.id);
    if (!cust) return res.status(404).json({ message: 'Customer not found' });

    Object.assign(cust, req.body);
    await cust.save(); // triggers pre-save hook for isVIP logic
    res.json(cust);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// DELETE /api/customers/:id
// ─────────────────────────────────────────────────────────────────────────────
exports.deleteCustomer = async (req, res) => {
  try {
    const cust = await Customer.findByIdAndDelete(req.params.id);
    if (!cust) return res.status(404).json({ message: 'Customer not found' });
    res.json({ message: 'Customer deleted', customer: cust });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
