const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/customerController');

// IMPORTANT: /vip must be declared BEFORE /:id
router.get('/vip',  ctrl.getTopVIPCustomers);   // GET /api/customers/vip?limit=5

router.get('/',     ctrl.getAllCustomers);
router.get('/:id',  ctrl.getCustomerById);
router.post('/',    ctrl.createCustomer);
router.put('/:id',  ctrl.updateCustomer);
router.delete('/:id', ctrl.deleteCustomer);

module.exports = router;
