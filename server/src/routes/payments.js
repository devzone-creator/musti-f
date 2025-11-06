const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const { chargeOrder, getPayment } = require('../controllers/paymentController');

router.post('/charge', auth(), chargeOrder);
router.get('/:orderId', auth(), getPayment);

module.exports = router;