const Order        = require('../models/Order');
const OrderDetails = require('../models/OrderDetails');
const Customer     = require('../models/Customer');
const Product      = require('../models/Product');
const Category     = require('../models/Category');

// Trạng thái được tính là "đã thanh toán"
const PAID_STATUSES = ['Delivered'];

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/statistics/revenue
//
// Tổng hợp doanh thu từ các đơn hàng đã thanh toán (status = "Delivered")
//
// Query params (optional):
//   from  → ISO date string, e.g. 2026-01-01
//   to    → ISO date string, e.g. 2026-03-31
//
// Response:
// {
//   totalRevenue,
//   totalOrders,
//   averageOrderValue,
//   byMonth: [ { year, month, revenue, orders }, ... ],
//   topProducts: [ { name, model, madeBy, totalSold, totalRevenue }, ... ]
// }
// ─────────────────────────────────────────────────────────────────────────────
exports.getRevenue = async (req, res) => {
  try {
    const { from, to } = req.query;

    // Build date filter
    const dateFilter = {};
    if (from) dateFilter.$gte = new Date(from);
    if (to)   dateFilter.$lte = new Date(new Date(to).setHours(23, 59, 59, 999));

    const matchStage = { status: { $in: PAID_STATUSES } };
    if (from || to) matchStage.orderDate = dateFilter;

    // ── Tổng doanh thu & số đơn ──────────────────────────────────────────────
    const [summary] = await Order.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id:          null,
          totalRevenue: { $sum: '$finalAmount' },
          totalOrders:  { $sum: 1 },
          avgOrder:     { $avg: '$finalAmount' },
        },
      },
    ]);

    // ── Doanh thu theo tháng ─────────────────────────────────────────────────
    const byMonth = await Order.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: {
            year:  { $year:  '$orderDate' },
            month: { $month: '$orderDate' },
          },
          revenue: { $sum: '$finalAmount' },
          orders:  { $sum: 1 },
        },
      },
      {
        $project: {
          _id:     0,
          year:    '$_id.year',
          month:   '$_id.month',
          revenue: 1,
          orders:  1,
        },
      },
      { $sort: { year: 1, month: 1 } },
    ]);

    // ── Top 5 sản phẩm bán chạy ──────────────────────────────────────────────
    // Lấy ID các order đã thanh toán trong khoảng
    const paidOrders = await Order.find(matchStage).select('_id');
    const paidOrderIds = paidOrders.map((o) => o._id);

    const topProducts = await OrderDetails.aggregate([
      { $match: { order: { $in: paidOrderIds } } },
      {
        $group: {
          _id:          '$product',
          totalSold:    { $sum: '$quantity' },
          totalRevenue: { $sum: '$subtotal' },
        },
      },
      { $sort: { totalRevenue: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from:         'products',
          localField:   '_id',
          foreignField: '_id',
          as:           'productInfo',
        },
      },
      { $unwind: '$productInfo' },
      {
        $project: {
          _id:          0,
          productId:    '$_id',
          name:         '$productInfo.name',
          model:        '$productInfo.model',
          madeBy:       '$productInfo.madeBy',
          totalSold:    1,
          totalRevenue: 1,
        },
      },
    ]);

    // ── Doanh thu theo danh mục ──────────────────────────────────────────────
    const byCategory = await OrderDetails.aggregate([
      { $match: { order: { $in: paidOrderIds } } },
      {
        $lookup: {
          from:         'products',
          localField:   'product',
          foreignField: '_id',
          as:           'prod',
        },
      },
      { $unwind: '$prod' },
      {
        $lookup: {
          from:         'categories',
          localField:   'prod.category',
          foreignField: '_id',
          as:           'cat',
        },
      },
      { $unwind: { path: '$cat', preserveNullAndEmptyArrays: true } },
      {
        $group: {
          _id:          { id: '$cat._id', name: '$cat.name' },
          totalRevenue: { $sum: '$subtotal' },
          totalSold:    { $sum: '$quantity' },
        },
      },
      { $sort: { totalRevenue: -1 } },
      {
        $project: {
          _id:          0,
          categoryId:   '$_id.id',
          categoryName: { $ifNull: ['$_id.name', 'Không xác định'] },
          totalRevenue: 1,
          totalSold:    1,
        },
      },
    ]);

    res.json({
      period: {
        from: from || 'all time',
        to:   to   || 'all time',
      },
      totalRevenue:       summary?.totalRevenue       ?? 0,
      totalOrders:        summary?.totalOrders        ?? 0,
      averageOrderValue:  Math.round(summary?.avgOrder ?? 0),
      byMonth,
      byCategory,
      topProducts,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/statistics/overview
// Thống kê tổng quan: tổng khách, sản phẩm, đơn hàng, doanh thu
// ─────────────────────────────────────────────────────────────────────────────
exports.getOverview = async (req, res) => {
  try {
    const [
      totalCustomers,
      vipCustomers,
      totalProducts,
      totalOrders,
      revenue,
    ] = await Promise.all([
      Customer.countDocuments(),
      Customer.countDocuments({ isVIP: true }),
      Product.countDocuments({ isActive: true }),
      Order.countDocuments(),
      Order.aggregate([
        { $match: { status: { $in: PAID_STATUSES } } },
        { $group: { _id: null, total: { $sum: '$finalAmount' } } },
      ]),
    ]);

    res.json({
      totalCustomers,
      vipCustomers,
      totalProducts,
      totalOrders,
      totalRevenue: revenue[0]?.total ?? 0,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
