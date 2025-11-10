const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

// 获取购物车
router.get('/', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;

    const [cartItems] = await db.query(`
      SELECT 
        ci.id as cart_item_id,
        ci.quantity,
        p.id as product_id,
        p.name,
        p.image,
        p.price,
        p.original_price,
        ps.id as spec_id,
        ps.spec_name,
        ps.price as spec_price,
        ps.original_price as spec_original_price
      FROM cart_items ci
      JOIN products p ON ci.product_id = p.id
      LEFT JOIN product_specs ps ON ci.spec_id = ps.id
      WHERE ci.user_id = ?
    `, [userId]);

    // 格式化购物车数据
    const formattedItems = cartItems.map(item => ({
      cartItemId: `${item.product_id}_${item.spec_name || 'default'}`,
      id: item.product_id,
      name: item.name,
      image: item.image,
      price: item.spec_price ? parseFloat(item.spec_price) : parseFloat(item.price),
      originalPrice: item.spec_original_price ? parseFloat(item.spec_original_price) : parseFloat(item.original_price),
      quantity: item.quantity,
      spec: item.spec_name || ''
    }));

    res.json({
      success: true,
      data: formattedItems
    });
  } catch (error) {
    console.error('获取购物车错误:', error);
    res.status(500).json({ success: false, message: '获取购物车失败' });
  }
});

// 添加商品到购物车
router.post('/', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const { productId, specId, quantity = 1 } = req.body;

    // 检查商品是否存在
    const [products] = await db.query('SELECT id FROM products WHERE id = ?', [productId]);
    if (products.length === 0) {
      return res.status(404).json({ success: false, message: '商品不存在' });
    }

    // 检查购物车中是否已存在该商品（相同规格）
    const [existing] = await db.query(
      'SELECT id, quantity FROM cart_items WHERE user_id = ? AND product_id = ? AND (spec_id = ? OR (spec_id IS NULL AND ? IS NULL))',
      [userId, productId, specId, specId]
    );

    if (existing.length > 0) {
      // 更新数量
      await db.query(
        'UPDATE cart_items SET quantity = quantity + ? WHERE id = ?',
        [quantity, existing[0].id]
      );
    } else {
      // 添加新项
      await db.query(
        'INSERT INTO cart_items (user_id, product_id, spec_id, quantity) VALUES (?, ?, ?, ?)',
        [userId, productId, specId, quantity]
      );
    }

    res.json({
      success: true,
      message: '已添加到购物车'
    });
  } catch (error) {
    console.error('添加购物车错误:', error);
    res.status(500).json({ success: false, message: '添加购物车失败' });
  }
});

// 更新购物车商品数量
router.put('/:cartItemId', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const { cartItemId } = req.params;
    const { quantity } = req.body;

    if (quantity <= 0) {
      return res.status(400).json({ success: false, message: '数量必须大于0' });
    }

    await db.query(
      'UPDATE cart_items SET quantity = ? WHERE id = ? AND user_id = ?',
      [quantity, cartItemId, userId]
    );

    res.json({
      success: true,
      message: '更新成功'
    });
  } catch (error) {
    console.error('更新购物车错误:', error);
    res.status(500).json({ success: false, message: '更新购物车失败' });
  }
});

// 删除购物车商品
router.delete('/:cartItemId', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const { cartItemId } = req.params;

    await db.query(
      'DELETE FROM cart_items WHERE id = ? AND user_id = ?',
      [cartItemId, userId]
    );

    res.json({
      success: true,
      message: '删除成功'
    });
  } catch (error) {
    console.error('删除购物车商品错误:', error);
    res.status(500).json({ success: false, message: '删除失败' });
  }
});

// 清空购物车
router.delete('/', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;

    await db.query('DELETE FROM cart_items WHERE user_id = ?', [userId]);

    res.json({
      success: true,
      message: '购物车已清空'
    });
  } catch (error) {
    console.error('清空购物车错误:', error);
    res.status(500).json({ success: false, message: '清空购物车失败' });
  }
});

module.exports = router;

