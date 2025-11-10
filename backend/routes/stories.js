const express = require('express');
const router = express.Router();
const db = require('../config/database');

// 获取所有故事
router.get('/', async (req, res) => {
  try {
    const [stories] = await db.query(
      'SELECT * FROM stories WHERE status = ? ORDER BY created_at DESC',
      ['published']
    );

    res.json({
      success: true,
      data: stories
    });
  } catch (error) {
    console.error('获取故事列表错误:', error);
    res.status(500).json({ success: false, message: '获取故事列表失败' });
  }
});

// 获取故事详情
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const [stories] = await db.query('SELECT * FROM stories WHERE id = ?', [id]);

    if (stories.length === 0) {
      return res.status(404).json({ success: false, message: '故事不存在' });
    }

    // 增加浏览量
    await db.query('UPDATE stories SET views = views + 1 WHERE id = ?', [id]);

    res.json({
      success: true,
      data: stories[0]
    });
  } catch (error) {
    console.error('获取故事详情错误:', error);
    res.status(500).json({ success: false, message: '获取故事详情失败' });
  }
});

module.exports = router;

