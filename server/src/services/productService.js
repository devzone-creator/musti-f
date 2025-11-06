const DatabaseUtils = require('../config/db-utils');
const { pool } = require('../config/db');
const fs = require('fs').promises;
const path = require('path');

class ProductService {
  // Get all products with pagination and filters
  static async getAllProducts(options = {}) {
    try {
      const {
        page = 1,
        limit = 12,
        category = null,
        search = null,
        sortBy = 'created_at',
        sortOrder = 'DESC',
        isActive = true
      } = options;

      // Whitelist allowed sort columns to prevent SQL injection
      const allowedSortColumns = ['created_at', 'title', 'price', 'stock'];
      const allowedSortOrders = ['ASC', 'DESC'];
      
      const safeSortBy = allowedSortColumns.includes(sortBy) ? sortBy : 'created_at';
      const safeSortOrder = allowedSortOrders.includes(sortOrder.toUpperCase()) ? sortOrder.toUpperCase() : 'DESC';

      const offset = (page - 1) * limit;
      let whereConditions = [];
      let queryParams = [];
      let paramIndex = 1;

      // Build WHERE conditions
      if (isActive !== null) {
        whereConditions.push(`p.is_active = $${paramIndex}`);
        queryParams.push(isActive);
        paramIndex++;
      }

      if (category) {
        whereConditions.push(`c.name ILIKE $${paramIndex}`);
        queryParams.push(`%${category}%`);
        paramIndex++;
      }

      if (search) {
        whereConditions.push(`(p.title ILIKE $${paramIndex} OR p.description ILIKE $${paramIndex + 1})`);
        queryParams.push(`%${search}%`, `%${search}%`);
        paramIndex += 2;
      }

      const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

      // Main query
      const query = `
        SELECT 
          p.*,
          c.name as category_name,
          c.id as category_id
        FROM products p
        LEFT JOIN categories c ON p.category_id = c.id
        ${whereClause}
        ORDER BY p.${safeSortBy} ${safeSortOrder}
        LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
      `;

      queryParams.push(limit, offset);

      const result = await pool.query(query, queryParams);

      // Get total count for pagination
      const countQuery = `
        SELECT COUNT(*) as total
        FROM products p
        LEFT JOIN categories c ON p.category_id = c.id
        ${whereClause}
      `;

      const countResult = await pool.query(countQuery, queryParams.slice(0, -2));
      const total = parseInt(countResult.rows[0].total);

      return {
        success: true,
        products: result.rows,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      console.error('Get products error:', error.message);
      throw new Error('Failed to fetch products');
    }
  }

  // Get single product by ID
  static async getProductById(productId) {
    try {
      const query = `
        SELECT 
          p.*,
          c.name as category_name,
          c.id as category_id
        FROM products p
        LEFT JOIN categories c ON p.category_id = c.id
        WHERE p.id = $1
      `;

      const result = await pool.query(query, [productId]);

      if (result.rows.length === 0) {
        throw new Error('Product not found');
      }

      return {
        success: true,
        product: result.rows[0]
      };
    } catch (error) {
      console.error('Get product error:', error.message);
      throw new Error(error.message || 'Failed to fetch product');
    }
  }

  // Create new product with image upload support
  static async createProduct(productData, imageFile = null) {
    try {
      const {
        title,
        description,
        price,
        categoryId,
        stock = 0,
        sku,
        sizes = [],
        colors = []
      } = productData;

      // Validate required fields
      if (!title || !price) {
        throw new Error('Title and price are required');
      }

      // Validate data types and ranges
      const parsedPrice = parseFloat(price);
      const parsedStock = parseInt(stock);
      
      if (isNaN(parsedPrice) || parsedPrice < 0) {
        throw new Error('Price must be a valid positive number');
      }
      
      if (isNaN(parsedStock) || parsedStock < 0) {
        throw new Error('Stock quantity must be a valid non-negative number');
      }

      // Validate title length
      if (title.length < 2 || title.length > 255) {
        throw new Error('Product title must be between 2 and 255 characters');
      }

      // Check if SKU already exists
      if (sku) {
        const existingSku = await DatabaseUtils.findOne('products', { sku });
        if (existingSku) {
          throw new Error('SKU already exists');
        }
      }

      // Process image upload
      let imageUrl = null;
      if (imageFile) {
        imageUrl = await this.processImageUpload(imageFile);
      }

      // Validate and process sizes/colors
      const validatedSizes = this.validateSizes(sizes);
      const validatedColors = this.validateColors(colors);

      const newProduct = await DatabaseUtils.insert('products', {
        title: title.trim(),
        description: description ? description.trim() : null,
        price: parsedPrice,
        category_id: categoryId || null,
        stock: parsedStock,
        sku: sku ? sku.trim().toUpperCase() : null,
        image: imageUrl,
        sizes: JSON.stringify(validatedSizes),
        colors: JSON.stringify(validatedColors),
        is_active: true,
        is_featured: false,
        created_at: new Date(),
        updated_at: new Date()
      });

      return {
        success: true,
        product: newProduct,
        message: 'Product created successfully'
      };
    } catch (error) {
      console.error('Create product error:', error.message);
      throw new Error(error.message || 'Failed to create product');
    }
  }

  // Update product with image upload support
  static async updateProduct(productId, updateData, imageFile = null) {
    try {
      const {
        title,
        description,
        price,
        categoryId,
        stock,
        sku,
        sizes,
        colors,
        isActive,
        isFeatured
      } = updateData;

      // Check if product exists
      const existingProduct = await DatabaseUtils.findOne('products', { id: productId });
      if (!existingProduct) {
        throw new Error('Product not found');
      }

      // Validate data types if provided
      if (price !== undefined) {
        const parsedPrice = parseFloat(price);
        if (isNaN(parsedPrice) || parsedPrice < 0) {
          throw new Error('Price must be a valid positive number');
        }
      }

      if (stock !== undefined) {
        const parsedStock = parseInt(stock);
        if (isNaN(parsedStock) || parsedStock < 0) {
          throw new Error('Stock quantity must be a valid non-negative number');
        }
      }

      // Validate title length if provided
      if (title !== undefined && (title.length < 2 || title.length > 255)) {
        throw new Error('Product title must be between 2 and 255 characters');
      }

      // Check if SKU already exists (excluding current product)
      if (sku && sku !== existingProduct.sku) {
        const existingSku = await pool.query(
          'SELECT id FROM products WHERE sku = $1 AND id != $2',
          [sku, productId]
        );
        if (existingSku.rows.length > 0) {
          throw new Error('SKU already exists');
        }
      }

      // Process image upload
      let imageUrl = existingProduct.image;
      if (imageFile) {
        // Remove old image if exists
        if (existingProduct.image) {
          await this.removeImage(existingProduct.image);
        }
        imageUrl = await this.processImageUpload(imageFile);
      }

      // Build update object
      const updateFields = { updated_at: new Date() };
      if (title !== undefined) updateFields.title = title.trim();
      if (description !== undefined) updateFields.description = description ? description.trim() : null;
      if (price !== undefined) updateFields.price = parseFloat(price);
      if (categoryId !== undefined) updateFields.category_id = categoryId;
      if (stock !== undefined) updateFields.stock = parseInt(stock);
      if (sku !== undefined) updateFields.sku = sku ? sku.trim().toUpperCase() : null;
      if (sizes !== undefined) updateFields.sizes = JSON.stringify(this.validateSizes(sizes));
      if (colors !== undefined) updateFields.colors = JSON.stringify(this.validateColors(colors));
      if (isActive !== undefined) updateFields.is_active = isActive;
      if (isFeatured !== undefined) updateFields.is_featured = isFeatured;
      if (imageFile) updateFields.image = imageUrl;

      const updatedProduct = await DatabaseUtils.update('products', updateFields, { id: productId });

      return {
        success: true,
        product: updatedProduct,
        message: 'Product updated successfully'
      };
    } catch (error) {
      console.error('Update product error:', error.message);
      throw new Error(error.message || 'Failed to update product');
    }
  }

  // Delete product (soft delete)
  static async deleteProduct(productId) {
    try {
      const existingProduct = await DatabaseUtils.findOne('products', { id: productId });
      if (!existingProduct) {
        throw new Error('Product not found');
      }

      // Soft delete by setting is_active to false
      await DatabaseUtils.update('products', { 
        is_active: false,
        updated_at: new Date()
      }, { id: productId });

      return {
        success: true,
        message: 'Product deleted successfully'
      };
    } catch (error) {
      console.error('Delete product error:', error.message);
      throw new Error(error.message || 'Failed to delete product');
    }
  }

  // Search products with advanced filtering
  static async searchProducts(searchOptions = {}) {
    try {
      const {
        query: searchQuery,
        category,
        minPrice,
        maxPrice,
        inStock = null,
        sizes = [],
        colors = [],
        sortBy = 'created_at',
        sortOrder = 'DESC',
        page = 1,
        limit = 12
      } = searchOptions;

      const offset = (page - 1) * limit;
      let whereConditions = ['p.is_active = true'];
      let queryParams = [];
      let paramIndex = 1;

      // Text search
      if (searchQuery) {
        whereConditions.push(`(p.title ILIKE $${paramIndex} OR p.description ILIKE $${paramIndex + 1})`);
        queryParams.push(`%${searchQuery}%`, `%${searchQuery}%`);
        paramIndex += 2;
      }

      // Category filter
      if (category) {
        whereConditions.push(`p.category_id = $${paramIndex}`);
        queryParams.push(category);
        paramIndex++;
      }

      // Price range
      if (minPrice !== undefined) {
        whereConditions.push(`p.price >= $${paramIndex}`);
        queryParams.push(parseFloat(minPrice));
        paramIndex++;
      }

      if (maxPrice !== undefined) {
        whereConditions.push(`p.price <= $${paramIndex}`);
        queryParams.push(parseFloat(maxPrice));
        paramIndex++;
      }

      // Stock filter
      if (inStock === true) {
        whereConditions.push('p.stock > 0');
      } else if (inStock === false) {
        whereConditions.push('p.stock = 0');
      }

      const whereClause = whereConditions.join(' AND ');
      
      // Validate sort parameters
      const allowedSortColumns = ['created_at', 'title', 'price', 'stock'];
      const safeSortBy = allowedSortColumns.includes(sortBy) ? sortBy : 'created_at';
      const safeSortOrder = ['ASC', 'DESC'].includes(sortOrder.toUpperCase()) ? sortOrder.toUpperCase() : 'DESC';

      const query = `
        SELECT 
          p.*,
          c.name as category_name,
          c.id as category_id
        FROM products p
        LEFT JOIN categories c ON p.category_id = c.id
        WHERE ${whereClause}
        ORDER BY p.${safeSortBy} ${safeSortOrder}
        LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
      `;

      queryParams.push(limit, offset);
      const result = await pool.query(query, queryParams);

      // Get total count
      const countQuery = `
        SELECT COUNT(*) as total
        FROM products p
        WHERE ${whereClause}
      `;
      const countResult = await pool.query(countQuery, queryParams.slice(0, -2));
      const total = parseInt(countResult.rows[0].total);

      return {
        success: true,
        products: result.rows,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      console.error('Search products error:', error.message);
      throw new Error('Failed to search products');
    }
  }

  // Update stock quantity
  static async updateStock(productId, quantity, operation = 'set') {
    try {
      const product = await DatabaseUtils.findOne('products', { id: productId });
      if (!product) {
        throw new Error('Product not found');
      }

      let newQuantity;
      switch (operation) {
        case 'add':
          newQuantity = product.stock + quantity;
          break;
        case 'subtract':
          newQuantity = product.stock - quantity;
          break;
        case 'set':
        default:
          newQuantity = quantity;
          break;
      }

      if (newQuantity < 0) {
        throw new Error('Stock quantity cannot be negative');
      }

      const updatedProduct = await DatabaseUtils.update('products', 
        { 
          stock: newQuantity,
          updated_at: new Date()
        }, 
        { id: productId }
      );

      return {
        success: true,
        product: updatedProduct,
        message: 'Stock updated successfully'
      };
    } catch (error) {
      console.error('Update stock error:', error.message);
      throw new Error(error.message || 'Failed to update stock');
    }
  }

  // Get low stock products
  static async getLowStockProducts(threshold = 5) {
    try {
      const query = `
        SELECT p.*, c.name as category_name
        FROM products p
        LEFT JOIN categories c ON p.category_id = c.id
        WHERE p.stock <= $1 AND p.is_active = true
        ORDER BY p.stock ASC
      `;

      const result = await pool.query(query, [threshold]);

      return {
        success: true,
        products: result.rows
      };
    } catch (error) {
      console.error('Get low stock products error:', error.message);
      throw new Error('Failed to fetch low stock products');
    }
  }

  // Get featured products
  static async getFeaturedProducts(limit = 8) {
    try {
      const query = `
        SELECT p.*, c.name as category_name
        FROM products p
        LEFT JOIN categories c ON p.category_id = c.id
        WHERE p.is_active = true AND p.is_featured = true
        ORDER BY p.created_at DESC
        LIMIT $1
      `;

      const result = await pool.query(query, [limit]);

      return {
        success: true,
        products: result.rows
      };
    } catch (error) {
      console.error('Get featured products error:', error.message);
      throw new Error('Failed to fetch featured products');
    }
  }

  // Check product availability
  static async checkAvailability(productId, quantity = 1) {
    try {
      const product = await DatabaseUtils.findOne('products', { id: productId });
      if (!product) {
        throw new Error('Product not found');
      }

      if (!product.is_active) {
        return {
          success: false,
          available: false,
          message: 'Product is not available'
        };
      }

      if (product.stock < quantity) {
        return {
          success: true,
          available: false,
          message: 'Insufficient stock',
          availableQuantity: product.stock
        };
      }

      return {
        success: true,
        available: true,
        message: 'Product is available',
        availableQuantity: product.stock
      };
    } catch (error) {
      console.error('Check availability error:', error.message);
      throw new Error(error.message || 'Failed to check product availability');
    }
  }

  // Helper method to process image upload
  static async processImageUpload(imageFile) {
    if (!imageFile) return null;

    try {
      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
      if (!allowedTypes.includes(imageFile.mimetype)) {
        throw new Error(`Invalid file type: ${imageFile.mimetype}`);
      }

      // Validate file size (5MB limit)
      const maxSize = 5 * 1024 * 1024;
      if (imageFile.size > maxSize) {
        throw new Error('File size exceeds 5MB limit');
      }

      // Ensure upload directory exists
      const uploadDir = path.join(process.cwd(), 'uploads', 'products');
      try {
        await fs.mkdir(uploadDir, { recursive: true });
      } catch (error) {
        console.error('Failed to create upload directory:', error);
      }

      // Generate unique filename
      const timestamp = Date.now();
      const randomString = Math.random().toString(36).substring(2, 15);
      const extension = path.extname(imageFile.originalname);
      const filename = `product_${timestamp}_${randomString}${extension}`;

      const filepath = path.join(uploadDir, filename);

      // Save file
      await fs.writeFile(filepath, imageFile.buffer);

      // Return relative path for database
      return filename;
    } catch (error) {
      console.error('Image upload error:', error.message);
      throw new Error('Failed to upload image');
    }
  }

  // Helper method to remove image file
  static async removeImage(imagePath) {
    try {
      if (imagePath) {
        const fullPath = path.join(process.cwd(), 'uploads', 'products', imagePath);
        await fs.unlink(fullPath);
      }
    } catch (error) {
      // Don't throw error as this is cleanup
      console.error('Failed to remove image:', error.message);
    }
  }

  // Helper method to validate sizes
  static validateSizes(sizes) {
    if (!Array.isArray(sizes)) {
      return [];
    }

    const validSizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'];
    return sizes.filter(size => {
      const upperSize = size.toString().toUpperCase();
      return validSizes.includes(upperSize) || /^\d+$/.test(size); // Allow numeric sizes too
    }).map(size => size.toString().trim());
  }

  // Helper method to validate colors
  static validateColors(colors) {
    if (!Array.isArray(colors)) {
      return [];
    }

    return colors.filter(color => {
      const colorStr = color.toString().trim();
      return colorStr.length > 0 && colorStr.length <= 50;
    }).map(color => color.toString().trim());
  }
}

module.exports = ProductService;