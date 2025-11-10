const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { authenticateToken, authorizeRole } = require('../middleware/auth');

// 创建订单
router.post('/', authenticateToken, async (req, res) => {
  const connection = await db.getConnection();
  
  try {
    await connection.beginTransaction();

    const userId = req.user.id;
    const { items, totalAmount, shippingAddress, contactPhone, paymentMethod, remark } = req.body;

    // 生成订单号
    const orderNo = 'ORD' + Date.now();

    // 插入订单
    const [orderResult] = await connection.query(
      `INSERT INTO orders (order_no, user_id, user_name, total_amount, shipping_address, contact_phone, payment_method, remark)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [orderNo, userId, req.user.username, totalAmount, shippingAddress, contactPhone, paymentMethod, remark]
    );

    const orderId = orderResult.insertId;

    // 插入订单商品
    for (const item of items) {
      await connection.query(
        `INSERT INTO order_items (order_id, product_id, product_name, farmer_id, spec_name, price, quantity, image)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [orderId, item.id, item.name, item.farmerId, item.spec, item.price, item.quantity, item.image]
      );

      // 更新商品销量和库存
      await connection.query(
        'UPDATE products SET sales = sales + ?, stock = stock - ? WHERE id = ?',
        [item.quantity, item.quantity, item.id]
      );
    }

    // 清空购物车
    await connection.query('DELETE FROM cart_items WHERE user_id = ?', [userId]);

    await connection.commit();

    res.status(201).json({
      success: true,
      message: '订单创建成功',
      data: {
        id: orderId,
        orderNo
      }
    });
  } catch (error) {
    await connection.rollback();
    console.error('创建订单错误:', error);
    res.status(500).json({ success: false, message: '创建订单失败' });
  } finally {
    connection.release();
  }
});

// 获取订单列表
router.get('/', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;
    const farmerId = req.user.farmerId;
    const { status } = req.query;

    let query = `
      SELECT o.*, 
        (SELECT JSON_ARRAYAGG(
          JSON_OBJECT(
            'id', oi.id,
            'productId', oi.product_id,
            'productName', oi.product_name,
            'farmerId', oi.farmer_id,
            'specName', oi.spec_name,
            'price', oi.price,
            'quantity', oi.quantity,
            'image', oi.image
          )
        ) FROM order_items oi WHERE oi.order_id = o.id) as items
      FROM orders o
      WHERE 1=1
    `;
    const params = [];

    // 根据角色筛选订单
    if (userRole === 'buyer') {
      query += ' AND o.user_id = ?';
      params.push(userId);
    } else if (userRole === 'farmer') {
      query += ' AND EXISTS (SELECT 1 FROM order_items oi WHERE oi.order_id = o.id AND oi.farmer_id = ?)';
      params.push(farmerId);
    }
    // admin可以看到所有订单

    // 状态筛选
    if (status && status !== 'all') {
      query += ' AND o.status = ?';
      params.push(status);
    }

    query += ' ORDER BY o.created_at DESC';

    const [orders] = await db.query(query, params);

    // 解析items JSON
    orders.forEach(order => {
      if (order.items) {
        order.items = JSON.parse(order.items);
      }
      order.total_amount = parseFloat(order.total_amount);
    });

    res.json({
      success: true,
      data: orders
    });
  } catch (error) {
    console.error('获取订单列表错误:', error);
    res.status(500).json({ success: false, message: '获取订单列表失败' });
  }
});

// 获取订单详情
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const userRole = req.user.role;

    const [orders] = await db.query('SELECT * FROM orders WHERE id = ?', [id]);

    if (orders.length === 0) {
      return res.status(404).json({ success: false, message: '订单不存在' });
    }

    const order = orders[0];

    // 权限检查
    if (userRole === 'buyer' && order.user_id !== userId) {
      return res.status(403).json({ success: false, message: '无权访问此订单' });
    }

    // 获取订单商品
    const [items] = await db.query('SELECT * FROM order_items WHERE order_id = ?', [id]);
    
    order.items = items.map(item => ({
      id: item.id,
      productId: item.product_id,
      productName: item.product_name,
      farmerId: item.farmer_id,
      specName: item.spec_name,
      price: parseFloat(item.price),
      quantity: item.quantity,
      image: item.image
    }));

    order.total_amount = parseFloat(order.total_amount);

    res.json({
      success: true,
      data: order
    });
  } catch (error) {
    console.error('获取订单详情错误:', error);
    res.status(500).json({ success: false, message: '获取订单详情失败' });
  }
});

// 更新订单状态
router.put('/:id/status', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const userRole = req.user.role;

    // 只有管理员和农户可以更新订单状态
    if (userRole !== 'admin' && userRole !== 'farmer') {
      return res.status(403).json({ success: false, message: '无权限操作' });
    }

    const validStatuses = ['pending', 'paid', 'shipped', 'completed', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: '无效的订单状态' });
    }

    // 更新状态时间戳
    let timeField = null;
    if (status === 'paid') timeField = 'paid_at';
    else if (status === 'shipped') timeField = 'shipped_at';
    else if (status === 'completed') timeField = 'completed_at';
    else if (status === 'cancelled') timeField = 'cancelled_at';

    let query = 'UPDATE orders SET status = ?';
    const params = [status];

    if (timeField) {
      query += `, ${timeField} = NOW()`;
    }

    query += ' WHERE id = ?';
    params.push(id);

    await db.query(query, params);

    res.json({
      success: true,
      message: '订单状态更新成功'
    });
  } catch (error) {
    console.error('更新订单状态错误:', error);
    res.status(500).json({ success: false, message: '更新订单状态失败' });
  }
});

// 添加物流信息
router.put('/:id/tracking', authenticateToken, authorizeRole('admin', 'farmer'), async (req, res) => {
  try {
    const { id } = req.params;
    const { trackingNo, trackingCompany } = req.body;

    await db.query(
      'UPDATE orders SET tracking_no = ?, tracking_company = ? WHERE id = ?',
      [trackingNo, trackingCompany, id]
    );

    res.json({
      success: true,
      message: '物流信息添加成功'
    });
  } catch (error) {
    console.error('添加物流信息错误:', error);
    res.status(500).json({ success: false, message: '添加物流信息失败' });
  }
});

// 取消订单
router.put('/:id/cancel', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    const userId = req.user.id;

    const [orders] = await db.query('SELECT user_id, status FROM orders WHERE id = ?', [id]);

    if (orders.length === 0) {
      return res.status(404).json({ success: false, message: '订单不存在' });
    }

    const order = orders[0];

    // 只能取消自己的订单
    if (order.user_id !== userId) {
      return res.status(403).json({ success: false, message: '无权限操作' });
    }

    // 只能取消待支付的订单
    if (order.status !== 'pending') {
      return res.status(400).json({ success: false, message: '该订单无法取消' });
    }

    await db.query(
      'UPDATE orders SET status = ?, cancel_reason = ?, cancelled_at = NOW() WHERE id = ?',
      ['cancelled', reason, id]
    );

    res.json({
      success: true,
      message: '订单已取消'
    });
  } catch (error) {
    console.error('取消订单错误:', error);
    res.status(500).json({ success: false, message: '取消订单失败' });
  }
});

// 获取订单统计
router.get('/stats/summary', authenticateToken, authorizeRole('admin'), async (req, res) => {
  try {
    const [stats] = await db.query(`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
        SUM(CASE WHEN status = 'paid' THEN 1 ELSE 0 END) as paid,
        SUM(CASE WHEN status = 'shipped' THEN 1 ELSE 0 END) as shipped,
        SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed,
        SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) as cancelled,
        SUM(CASE WHEN status != 'cancelled' THEN total_amount ELSE 0 END) as totalAmount
      FROM orders
    `);

    res.json({
      success: true,
      data: {
        ...stats[0],
        totalAmount: parseFloat(stats[0].totalAmount || 0)
      }
    });
  } catch (error) {
    console.error('获取订单统计错误:', error);
    res.status(500).json({ success: false, message: '获取订单统计失败' });
  }
});

module.exports = router;

