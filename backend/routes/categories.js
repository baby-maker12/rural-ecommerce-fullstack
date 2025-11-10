const express = require('express');
const router = express.Router();
const db = require('../config/database');

// 获取所有分类
router.get('/', async (req, res) => {
  try {
    const [categories] = await db.query(
      'SELECT * FROM categories ORDER BY sort_order ASC'
    );

    res.json({
      success: true,
      data: categories
    });
  } catch (error) {
    console.error('获取分类列表错误:', error);
    res.status(500).json({ success: false, message: '获取分类列表失败' });
  }
});

module.exports = router;

