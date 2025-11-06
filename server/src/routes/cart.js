const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const { addToCart, getCart, removeFromCart } = require('../controllers/cartController');

router.post('/', auth(), addToCart);
router.get('/', auth(), getCart);
router.delete('/:id', auth(), removeFromCart);

module.exports = router;
