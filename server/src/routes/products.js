const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { body } = require('express-validator');
const { 
  createProduct, 
  listProducts, 
  getProduct, 
  updateProduct, 
  deleteProduct,
  searchProducts,
  getFeaturedProducts,
  updateStock,
  checkAvailability
} = require('../controllers/productController');
const { auth, authenticateToken, requireAdmin, optionalAuth } = require('../middleware/auth');

// Enhanced multer configuration for product images
const storage = multer.memoryStorage(); // Use memory storage for better control

const fileFilter = (req, file, cb) => {
  // Check file type
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only JPEG, PNG, and WebP images are allowed.'), false);
  }
};

const upload = multer({ 
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  }
});

// Public routes
router.get('/', listProducts);
router.get('/search', searchProducts);
router.get('/featured', getFeaturedProducts);
router.get('/:id', getProduct);
router.get('/:id/availability', checkAvailability);

// Admin-only routes with enhanced validation
router.post(
  '/',
  authenticateToken,
  requireAdmin,
  upload.single('image'),
  [
    body('title').notEmpty().isLength({ min: 2, max: 255 }).withMessage('Title must be between 2 and 255 characters'),
    body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
    body('stock').optional().isInt({ min: 0 }).withMessage('Stock must be a non-negative integer'),
    body('categoryId').optional().isInt().withMessage('Category ID must be an integer'),
    body('sku').optional().isLength({ min: 1, max: 50 }).withMessage('SKU must be between 1 and 50 characters'),
    body('description').optional().isLength({ max: 2000 }).withMessage('Description must be less than 2000 characters')
  ],
  createProduct
);

router.put(
  '/:id',
  authenticateToken,
  requireAdmin,
  upload.single('image'),
  [
    body('title').optional().isLength({ min: 2, max: 255 }).withMessage('Title must be between 2 and 255 characters'),
    body('price').optional().isFloat({ min: 0 }).withMessage('Price must be a positive number'),
    body('stock').optional().isInt({ min: 0 }).withMessage('Stock must be a non-negative integer'),
    body('categoryId').optional().isInt().withMessage('Category ID must be an integer'),
    body('sku').optional().isLength({ min: 1, max: 50 }).withMessage('SKU must be between 1 and 50 characters'),
    body('description').optional().isLength({ max: 2000 }).withMessage('Description must be less than 2000 characters')
  ],
  updateProduct
);

router.delete('/:id', authenticateToken, requireAdmin, deleteProduct);

// Stock management routes
router.put(
  '/:id/stock',
  authenticateToken,
  requireAdmin,
  [
    body('quantity').isInt({ min: 0 }).withMessage('Quantity must be a non-negative integer'),
    body('operation').optional().isIn(['set', 'add', 'subtract']).withMessage('Operation must be set, add, or subtract')
  ],
  updateStock
);

// Legacy auth support for backward compatibility
router.post(
  '/legacy',
  auth('admin'),
  upload.single('image'),
  body('title').notEmpty().withMessage('title is required'),
  body('price').optional().isFloat({ min: 0 }).withMessage('price must be a positive number'),
  createProduct
);

module.exports = router;
