const { validationResult } = require('express-validator');
const ProductService = require('../services/productService');

async function createProduct(req, res) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        success: false, 
        errors: errors.array() 
      });
    }

    const { title, description, price, stock, categoryId, sku, sizes, colors } = req.body || {};
    const imageFile = req.file;

    const result = await ProductService.createProduct({
      title,
      description,
      price,
      stock,
      categoryId,
      sku,
      sizes: sizes ? JSON.parse(sizes) : [],
      colors: colors ? JSON.parse(colors) : []
    }, imageFile);

    res.status(201).json(result);
  } catch (error) {
    console.error('Create product controller error:', error.message);
    res.status(400).json({ 
      success: false, 
      error: error.message 
    });
  }
}

async function listProducts(req, res) {
  try {
    const {
      page = 1,
      limit = 12,
      category,
      search,
      sortBy = 'created_at',
      sortOrder = 'DESC',
      isActive = true
    } = req.query;

    const result = await ProductService.getAllProducts({
      page: parseInt(page),
      limit: parseInt(limit),
      category,
      search,
      sortBy,
      sortOrder,
      isActive: isActive === 'true'
    });

    res.json(result);
  } catch (error) {
    console.error('List products controller error:', error.message);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
}

async function getProduct(req, res) {
  try {
    const { id } = req.params;

    const result = await ProductService.getProductById(id);
    res.json(result);
  } catch (error) {
    console.error('Get product controller error:', error.message);
    const statusCode = error.message === 'Product not found' ? 404 : 500;
    res.status(statusCode).json({ 
      success: false, 
      error: error.message 
    });
  }
}

async function updateProduct(req, res) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        success: false, 
        errors: errors.array() 
      });
    }

    const { id } = req.params;
    const { title, description, price, stock, categoryId, sku, sizes, colors, isActive, isFeatured } = req.body || {};
    const imageFile = req.file;

    const result = await ProductService.updateProduct(id, {
      title,
      description,
      price,
      stock,
      categoryId,
      sku,
      sizes: sizes ? JSON.parse(sizes) : undefined,
      colors: colors ? JSON.parse(colors) : undefined,
      isActive: isActive !== undefined ? isActive === 'true' : undefined,
      isFeatured: isFeatured !== undefined ? isFeatured === 'true' : undefined
    }, imageFile);

    res.json(result);
  } catch (error) {
    console.error('Update product controller error:', error.message);
    const statusCode = error.message === 'Product not found' ? 404 : 400;
    res.status(statusCode).json({ 
      success: false, 
      error: error.message 
    });
  }
}

async function deleteProduct(req, res) {
  try {
    const { id } = req.params;

    const result = await ProductService.deleteProduct(id);
    res.json(result);
  } catch (error) {
    console.error('Delete product controller error:', error.message);
    const statusCode = error.message === 'Product not found' ? 404 : 500;
    res.status(statusCode).json({ 
      success: false, 
      error: error.message 
    });
  }
}

async function searchProducts(req, res) {
  try {
    const {
      query,
      category,
      minPrice,
      maxPrice,
      inStock,
      sizes,
      colors,
      sortBy = 'created_at',
      sortOrder = 'DESC',
      page = 1,
      limit = 12
    } = req.query;

    const result = await ProductService.searchProducts({
      query,
      category,
      minPrice: minPrice ? parseFloat(minPrice) : undefined,
      maxPrice: maxPrice ? parseFloat(maxPrice) : undefined,
      inStock: inStock === 'true' ? true : inStock === 'false' ? false : null,
      sizes: sizes ? sizes.split(',') : [],
      colors: colors ? colors.split(',') : [],
      sortBy,
      sortOrder,
      page: parseInt(page),
      limit: parseInt(limit)
    });

    res.json(result);
  } catch (error) {
    console.error('Search products controller error:', error.message);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
}

async function getFeaturedProducts(req, res) {
  try {
    const { limit = 8 } = req.query;

    const result = await ProductService.getFeaturedProducts(parseInt(limit));
    res.json(result);
  } catch (error) {
    console.error('Get featured products controller error:', error.message);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
}

async function updateStock(req, res) {
  try {
    const { id } = req.params;
    const { quantity, operation = 'set' } = req.body || {};

    if (quantity === undefined) {
      return res.status(400).json({ 
        success: false, 
        error: 'Quantity is required' 
      });
    }

    const result = await ProductService.updateStock(id, parseInt(quantity), operation);
    res.json(result);
  } catch (error) {
    console.error('Update stock controller error:', error.message);
    const statusCode = error.message === 'Product not found' ? 404 : 400;
    res.status(statusCode).json({ 
      success: false, 
      error: error.message 
    });
  }
}

async function checkAvailability(req, res) {
  try {
    const { id } = req.params;
    const { quantity = 1 } = req.query;

    const result = await ProductService.checkAvailability(id, parseInt(quantity));
    res.json(result);
  } catch (error) {
    console.error('Check availability controller error:', error.message);
    const statusCode = error.message === 'Product not found' ? 404 : 500;
    res.status(statusCode).json({ 
      success: false, 
      error: error.message 
    });
  }
}

module.exports = { 
  createProduct, 
  listProducts, 
  getProduct, 
  updateProduct, 
  deleteProduct,
  searchProducts,
  getFeaturedProducts,
  updateStock,
  checkAvailability
};
