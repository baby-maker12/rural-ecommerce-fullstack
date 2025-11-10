const express = require('express');
const router = express.Router();
const db = require('../config/database');

// 获取所有农户
router.get('/', async (req, res) => {
  try {
    const [farmers] = await db.query(
      'SELECT * FROM farmers WHERE status = ? ORDER BY created_at DESC',
      ['active']
    );

    // 处理certifications字段
    const processedFarmers = farmers.map(farmer => {
      if (farmer.certifications) {
        try {
          farmer.certifications = JSON.parse(farmer.certifications);
        } catch (e) {
          farmer.certifications = [];
        }
      } else {
        farmer.certifications = [];
      }
      // 添加totalSales字段（兼容前端）
      farmer.totalSales = farmer.total_sales;
      return farmer;
    });

    res.json({
      success: true,
      data: processedFarmers
    });
  } catch (error) {
    console.error('获取农户列表错误:', error);
    res.status(500).json({ success: false, message: '获取农户列表失败' });
  }
});

// 获取农户详情
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const [farmers] = await db.query('SELECT * FROM farmers WHERE id = ?', [id]);

    if (farmers.length === 0) {
      return res.status(404).json({ success: false, message: '农户不存在' });
    }

    const farmer = farmers[0];

    // 处理certifications字段
    if (farmer.certifications) {
      try {
        farmer.certifications = JSON.parse(farmer.certifications);
      } catch (e) {
        farmer.certifications = [];
      }
    } else {
      farmer.certifications = [];
    }

    // 添加totalSales字段（兼容前端）
    farmer.totalSales = farmer.total_sales;

    res.json({
      success: true,
      data: farmer
    });
  } catch (error) {
    console.error('获取农户详情错误:', error);
    res.status(500).json({ success: false, message: '获取农户详情失败' });
  }
});

module.exports = router;

