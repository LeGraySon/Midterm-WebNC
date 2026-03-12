const Product = require('../models/Product');
// GET /api/products
exports.getAllProducts = async (req, res) => {
  try {
    const { page = 1, limit = 20, category } = req.query;
    const filter = { isActive: true };
    if (category) filter.category = category;

    const total = await Product.countDocuments(filter);
    const products = await Product.find(filter)
      .populate('category', 'name slug')
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .sort({ createdAt: -1 });

    res.json({ total, page: Number(page), limit: Number(limit), data: products });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
// GET /api/products/:id
exports.getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate('category', 'name slug');
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
// GET /api/products/search
// Query params (all optional, combinable):
//   minPrice, maxPrice  → lọc theo khoảng giá
//   model               → tìm theo model (regex, không phân biệt hoa/thường)
//   madeBy              → tìm theo nhà sản xuất (regex)
//   name                → tìm theo tên sản phẩm (regex)
//   category            → ObjectId category
// Example: GET /api/products/search?minPrice=5000000&maxPrice=30000000&madeBy=Apple
// ─────────────────────────────────────────────────────────────────────────────
exports.searchProducts = async (req, res) => {
  try {
    const { minPrice, maxPrice, model, madeBy, name, category } = req.query;
    const filter = { isActive: true };

    // Price range
    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {};
      if (minPrice !== undefined) filter.price.$gte = Number(minPrice);
      if (maxPrice !== undefined) filter.price.$lte = Number(maxPrice);
    }

    // Model – partial, case-insensitive
    if (model) filter.model = { $regex: model, $options: 'i' };

    // Made-by – partial, case-insensitive
    if (madeBy) filter.madeBy = { $regex: madeBy, $options: 'i' };

    // Product name – partial, case-insensitive
    if (name) filter.name = { $regex: name, $options: 'i' };

    // Category
    if (category) filter.category = category;

    const products = await Product.find(filter)
      .populate('category', 'name slug')
      .sort({ price: 1 });

    res.json({ total: products.length, data: products });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/products
// ─────────────────────────────────────────────────────────────────────────────
exports.createProduct = async (req, res) => {
  try {
    const product = new Product(req.body);
    await product.save();
    await product.populate('category', 'name slug');
    res.status(201).json(product);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// PUT /api/products/:id
// ─────────────────────────────────────────────────────────────────────────────
exports.updateProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    ).populate('category', 'name slug');

    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// DELETE /api/products/:id  (soft delete – set isActive = false)
// ─────────────────────────────────────────────────────────────────────────────
exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json({ message: 'Product deleted (soft)', product });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// PUT /api/products/:id/stock
// Body: { quantity: <number> }  – cộng/trừ stock
// ─────────────────────────────────────────────────────────────────────────────
exports.updateStock = async (req, res) => {
  try {
    const { quantity } = req.body;
    if (quantity === undefined) return res.status(400).json({ message: 'quantity is required' });

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { $inc: { stock: quantity } },
      { new: true }
    );
    if (!product) return res.status(404).json({ message: 'Product not found' });
    if (product.stock < 0) {
      // Rollback
      await Product.findByIdAndUpdate(req.params.id, { $inc: { stock: -quantity } });
      return res.status(400).json({ message: 'Insufficient stock' });
    }
    res.json({ message: 'Stock updated', stock: product.stock });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
