const db = require('./config/database');

async function checkCategories() {
  try {
    console.log('=== 查询所有分类 ===');
    const [categories] = await db.query(`
      SELECT * FROM categories ORDER BY sort_order ASC
    `);
    
    console.log(`总共有 ${categories.length} 个分类：`);
    categories.forEach((c, index) => {
      console.log(`${index + 1}. ID: ${c.id}, 名称: ${c.name}, 图标: ${c.icon}, 排序: ${c.sort_order}`);
    });
    
    process.exit(0);
  } catch (error) {
    console.error('查询失败:', error);
    process.exit(1);
  }
}

checkCategories();

