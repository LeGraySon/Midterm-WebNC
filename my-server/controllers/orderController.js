const Order        = require('../models/Order');
const OrderDetails = require('../models/OrderDetails');
const Product      = require('../models/Product');
const Customer     = require('../models/Customer');

const VIP_THRESHOLD   = 5000000;  // 5 triệu VND → thành VIP
const VIP_DISCOUNT_PCT = 5;       // VIP được giảm 5%

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/orders
// ─────────────────────────────────────────────────────────────────────────────
exports.getAllOrders = async (req, res) => {
  try {
    const { status, customerId } = req.query;
    const filter = {};
    if (status)     filter.status     = status;
    if (customerId) filter.customer   = customerId;

    const orders = await Order.find(filter)
      .populate('customer', 'name email phone isVIP totalSpent')
      .populate('employee', 'name position')
      .sort({ orderDate: -1 });

    res.json({ total: orders.length, data: orders });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/orders/:id
// ─────────────────────────────────────────────────────────────────────────────
exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('customer', 'name email phone isVIP')
      .populate('employee', 'name position');
    if (!order) return res.status(404).json({ message: 'Order not found' });

    const details = await OrderDetails.find({ order: order._id })
      .populate('product', 'name price model madeBy imageUrl');

    res.json({ order, details });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/orders
// Tạo đơn hàng + cập nhật totalSpent + tự động phong VIP cho khách hàng
//
// Request body:
// {
//   "customerId": "<ObjectId>",
//   "employeeId": "<ObjectId>",   // optional
//   "items": [
//     { "productId": "<ObjectId>", "quantity": 2 },
//     ...
//   ],
//   "note": ""                    // optional
// }
// ─────────────────────────────────────────────────────────────────────────────
exports.createOrder = async (req, res) => {
  try {
    const { customerId, employeeId, items, note } = req.body;

    // ── Validate input ───────────────────────────────────────────────────────
    if (!customerId) return res.status(400).json({ message: 'customerId is required' });
    if (!items || !Array.isArray(items) || items.length === 0)
      return res.status(400).json({ message: 'items must be a non-empty array' });

    // ── Kiểm tra khách hàng tồn tại ─────────────────────────────────────────
    const customer = await Customer.findById(customerId);
    if (!customer) return res.status(404).json({ message: 'Customer not found' });

    // ── Kiểm tra & lấy thông tin từng sản phẩm ──────────────────────────────
    const productIds = items.map((i) => i.productId);
    const products   = await Product.find({ _id: { $in: productIds } });
    const productMap = {};
    products.forEach((p) => { productMap[p._id.toString()] = p; });

    for (const item of items) {
      const product = productMap[item.productId];
      if (!product)
        return res.status(404).json({ message: `Product not found: ${item.productId}` });
      if (!product.isActive)
        return res.status(400).json({ message: `Product is no longer available: ${product.name}` });
      if (product.stock < item.quantity)
        return res.status(400).json({ message: `Insufficient stock for "${product.name}" (available: ${product.stock})` });
    }

    // ── Tính tiền ────────────────────────────────────────────────────────────
    let totalAmount = 0;
    const detailsData = [];

    for (const item of items) {
      const product   = productMap[item.productId.toString()];
      const unitPrice = product.price;
      const subtotal  = unitPrice * item.quantity;
      totalAmount    += subtotal;

      detailsData.push({
        product:   product._id,
        quantity:  item.quantity,
        unitPrice,
        discount:  0,
        subtotal,
      });
    }

    // ── Áp dụng giảm giá VIP (5%) ────────────────────────────────────────────
    const wasVIP  = customer.isVIP;
    const discount = wasVIP ? Math.round(totalAmount * VIP_DISCOUNT_PCT / 100) : 0;
    const finalAmount = totalAmount - discount;

    // ── Tạo Order ────────────────────────────────────────────────────────────
    const order = await Order.create({
      customer:    customerId,
      employee:    employeeId || undefined,
      status:      'Delivered',
      totalAmount,
      discount,
      finalAmount,
      note:        note || '',
    });

    // ── Tạo OrderDetails ─────────────────────────────────────────────────────
    const detailDocs = detailsData.map((d) => ({ ...d, order: order._id }));
    await OrderDetails.insertMany(detailDocs);

    // ── Cập nhật stock sản phẩm ──────────────────────────────────────────────
    await Promise.all(
      items.map((item) =>
        Product.findByIdAndUpdate(item.productId, { $inc: { stock: -item.quantity } })
      )
    );

    // ── Cập nhật totalSpent + tự động phong VIP ──────────────────────────────
    customer.totalSpent += finalAmount;
    if (!customer.isVIP && customer.totalSpent >= VIP_THRESHOLD) {
      customer.isVIP = true;
    }
    await customer.save();

    // ── Trả về kết quả đầy đủ ────────────────────────────────────────────────
    const populatedOrder = await Order.findById(order._id)
      .populate('customer', 'name email phone isVIP totalSpent')
      .populate('employee', 'name position');

    const populatedDetails = await OrderDetails.find({ order: order._id })
      .populate('product', 'name price model madeBy');

    res.status(201).json({
      message:              wasVIP ? 'Order created (VIP discount applied)' : 'Order created successfully',
      vipDiscountApplied:   wasVIP,
      customerPromotedToVIP: !wasVIP && customer.isVIP,
      order:   populatedOrder,
      details: populatedDetails,
    });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// PUT /api/orders/:id/status
// Body: { "status": "Shipped" | "Delivered" | "Cancelled" | ... }
// ─────────────────────────────────────────────────────────────────────────────
exports.updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const allowed = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
    if (!allowed.includes(status))
      return res.status(400).json({ message: `Invalid status. Allowed: ${allowed.join(', ')}` });

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate('customer', 'name email isVIP');

    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json(order);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// DELETE /api/orders/:id
// ─────────────────────────────────────────────────────────────────────────────
exports.deleteOrder = async (req, res) => {
  try {
    const order = await Order.findByIdAndDelete(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    await OrderDetails.deleteMany({ order: order._id });
    res.json({ message: 'Order and its details deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
