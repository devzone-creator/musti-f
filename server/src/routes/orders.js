const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const { createOrder, listOrders, getLogs } = require('../controllers/orderController');

router.post('/', auth(), createOrder);
router.get('/', auth(), listOrders);
router.get('/logs', auth('admin'), getLogs);

module.exports = router;
