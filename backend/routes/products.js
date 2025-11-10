const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { authenticateToken, authorizeRole } = require('../middleware/auth');

// 获取所有商品（支持分类筛选、搜索、分页）
router.get('/', async (req, res) => {
  try {
    const { category, keyword, page = 1, limit = 100, farmerId } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT p.*, c.name as category_name, f.name as farmer_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN farmers f ON p.farmer_id = f.id
      WHERE p.status = 'active'
    `;
    const params = [];

    // 分类筛选
    if (category && category !== '全部商品') {
      query += ' AND c.name = ?';
      params.push(category);
    }

    // 关键词搜索
    if (keyword) {
      query += ' AND (p.name LIKE ? OR p.description LIKE ? OR c.name LIKE ?)';
      const searchTerm = `%${keyword}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }

    // 农户筛选
    if (farmerId) {
      query += ' AND p.farmer_id = ?';
      params.push(farmerId);
    }

    // 获取总数
    const countQuery = query.replace('SELECT p.*, c.name as category_name, f.name as farmer_name', 'SELECT COUNT(*) as total');
    const [countResult] = await db.query(countQuery, params);
    const total = countResult[0].total;

    // 添加排序和分页
    query += ' ORDER BY p.sales DESC, p.created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));

    const [products] = await db.query(query, params);

    // 获取每个商品的规格和图片
    for (let product of products) {
      // 获取规格
      const [specs] = await db.query(
        'SELECT id, spec_name, price, original_price, stock FROM product_specs WHERE product_id = ?',
        [product.id]
      );
      product.specs = specs.map(s => s.spec_name);
      product.specPrices = {};
      specs.forEach(s => {
        product.specPrices[s.spec_name] = {
          price: parseFloat(s.price),
          originalPrice: parseFloat(s.original_price)
        };
      });

      // 获取图片
      const [images] = await db.query(
        'SELECT image_url FROM product_images WHERE product_id = ? ORDER BY sort_order',
        [product.id]
      );
      product.images = images.map(img => img.image_url);

      // 转换features为数组
      if (product.features) {
        try {
          product.features = JSON.parse(product.features);
        } catch (e) {
          product.features = product.features.split(',');
        }
      }

      // 转换价格为数字
      product.price = parseFloat(product.price);
      product.original_price = parseFloat(product.original_price);
      product.rating = parseFloat(product.rating);

      // 添加驼峰命名字段（兼容前端）
      product.originalPrice = product.original_price;
      product.category = product.category_name;
      product.farmerId = product.farmer_id;
      product.farmerName = product.farmer_name;
    }

    res.json({
      success: true,
      data: products,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('获取商品列表错误:', error);
    res.status(500).json({ success: false, message: '获取商品列表失败' });
  }
});

// 获取热门商品
router.get('/hot', async (req, res) => {
  try {
    const { limit = 6 } = req.query;

    const [products] = await db.query(`
      SELECT p.*, c.name as category_name, f.name as farmer_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN farmers f ON p.farmer_id = f.id
      WHERE p.status = 'active'
      ORDER BY p.sales DESC
      LIMIT ?
    `, [parseInt(limit)]);

    // 获取规格和图片
    for (let product of products) {
      const [specs] = await db.query(
        'SELECT spec_name, price, original_price FROM product_specs WHERE product_id = ?',
        [product.id]
      );
      product.specs = specs.map(s => s.spec_name);
      product.specPrices = {};
      specs.forEach(s => {
        product.specPrices[s.spec_name] = {
          price: parseFloat(s.price),
          originalPrice: parseFloat(s.original_price)
        };
      });

      const [images] = await db.query(
        'SELECT image_url FROM product_images WHERE product_id = ? ORDER BY sort_order',
        [product.id]
      );
      product.images = images.map(img => img.image_url);

      if (product.features) {
        try {
          product.features = JSON.parse(product.features);
        } catch (e) {
          product.features = product.features.split(',');
        }
      }

      product.price = parseFloat(product.price);
      product.original_price = parseFloat(product.original_price);
      product.rating = parseFloat(product.rating);

      // 添加驼峰命名字段（兼容前端）
      product.originalPrice = product.original_price;
      product.category = product.category_name;
      product.farmerId = product.farmer_id;
      product.farmerName = product.farmer_name;
    }

    res.json({
      success: true,
      data: products
    });
  } catch (error) {
    console.error('获取热门商品错误:', error);
    res.status(500).json({ success: false, message: '获取热门商品失败' });
  }
});

// 获取新品推荐
router.get('/new', async (req, res) => {
  try {
    const { limit = 4 } = req.query;

    const [products] = await db.query(`
      SELECT p.*, c.name as category_name, f.name as farmer_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN farmers f ON p.farmer_id = f.id
      WHERE p.status = 'active'
      ORDER BY p.created_at DESC
      LIMIT ?
    `, [parseInt(limit)]);

    for (let product of products) {
      const [specs] = await db.query(
        'SELECT spec_name, price, original_price FROM product_specs WHERE product_id = ?',
        [product.id]
      );
      product.specs = specs.map(s => s.spec_name);
      product.specPrices = {};
      specs.forEach(s => {
        product.specPrices[s.spec_name] = {
          price: parseFloat(s.price),
          originalPrice: parseFloat(s.original_price)
        };
      });

      const [images] = await db.query(
        'SELECT image_url FROM product_images WHERE product_id = ? ORDER BY sort_order',
        [product.id]
      );
      product.images = images.map(img => img.image_url);

      if (product.features) {
        try {
          product.features = JSON.parse(product.features);
        } catch (e) {
          product.features = product.features.split(',');
        }
      }

      product.price = parseFloat(product.price);
      product.original_price = parseFloat(product.original_price);
      product.rating = parseFloat(product.rating);

      // 添加驼峰命名字段（兼容前端）
      product.originalPrice = product.original_price;
      product.category = product.category_name;
      product.farmerId = product.farmer_id;
      product.farmerName = product.farmer_name;
    }

    res.json({
      success: true,
      data: products
    });
  } catch (error) {
    console.error('获取新品推荐错误:', error);
    res.status(500).json({ success: false, message: '获取新品推荐失败' });
  }
});

// 获取单个商品详情
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const [products] = await db.query(`
      SELECT p.*, c.name as category_name, f.name as farmer_name, f.village, f.phone as farmer_phone
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN farmers f ON p.farmer_id = f.id
      WHERE p.id = ?
    `, [id]);

    if (products.length === 0) {
      return res.status(404).json({ success: false, message: '商品不存在' });
    }

    const product = products[0];

    // 获取规格
    const [specs] = await db.query(
      'SELECT id, spec_name, price, original_price, stock FROM product_specs WHERE product_id = ?',
      [id]
    );
    product.specs = specs.map(s => s.spec_name);
    product.specPrices = {};
    specs.forEach(s => {
      product.specPrices[s.spec_name] = {
        price: parseFloat(s.price),
        originalPrice: parseFloat(s.original_price),
        stock: s.stock
      };
    });

    // 获取图片
    const [images] = await db.query(
      'SELECT image_url FROM product_images WHERE product_id = ? ORDER BY sort_order',
      [id]
    );
    product.images = images.map(img => img.image_url);

    // 转换features为数组
    if (product.features) {
      try {
        product.features = JSON.parse(product.features);
      } catch (e) {
        product.features = product.features.split(',');
      }
    }

    product.price = parseFloat(product.price);
    product.original_price = parseFloat(product.original_price);
    product.rating = parseFloat(product.rating);

    // 添加驼峰命名字段（兼容前端）
    product.originalPrice = product.original_price;
    product.category = product.category_name;
    product.farmerId = product.farmer_id;
    product.farmerName = product.farmer_name;

    res.json({
      success: true,
      data: product
    });
  } catch (error) {
    console.error('获取商品详情错误:', error);
    res.status(500).json({ success: false, message: '获取商品详情失败' });
  }
});

module.exports = router;

