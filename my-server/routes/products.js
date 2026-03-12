const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/productController');

// IMPORTANT: /search must be declared BEFORE /:id to avoid conflict
router.get('/search', ctrl.searchProducts);   // GET /api/products/search?minPrice=&maxPrice=&model=&madeBy=

router.get('/',          ctrl.getAllProducts);
router.get('/:id',       ctrl.getProductById);
router.post('/',         ctrl.createProduct);
router.put('/:id',       ctrl.updateProduct);
router.put('/:id/stock', ctrl.updateStock);
router.delete('/:id',    ctrl.deleteProduct);

module.exports = router;
