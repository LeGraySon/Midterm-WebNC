const express = require('express');
const router = express.Router();
const OrderDetails = require('../models/OrderDetails');

router.get('/', async (req, res) => {
  try {
    const details = await OrderDetails.find()
      .populate('order')
      .populate('product', 'name price model madeBy');
    res.json(details);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET details by order ID
router.get('/order/:orderId', async (req, res) => {
  try {
    const details = await OrderDetails.find({ order: req.params.orderId })
      .populate('product', 'name price model madeBy imageUrl');
    res.json(details);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const detail = await OrderDetails.findById(req.params.id)
      .populate('order')
      .populate('product', 'name price model madeBy');
    if (!detail) return res.status(404).json({ message: 'OrderDetails not found' });
    res.json(detail);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const detail = new OrderDetails(req.body);
    await detail.save();
    res.status(201).json(detail);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const detail = await OrderDetails.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(detail);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await OrderDetails.findByIdAndDelete(req.params.id);
    res.json({ message: 'OrderDetails deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
