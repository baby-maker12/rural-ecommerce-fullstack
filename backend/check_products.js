const db = require('./config/database');

async function checkProducts() {
  try {
    console.log('=== 查询所有产品（按销量和创建时间排序）===');
    const [allProducts] = await db.query(`
      SELECT p.id, p.name, p.sales, p.created_at, c.name as category_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.status = 'active'
      ORDER BY p.sales DESC, p.created_at DESC
    `);
    
    console.log(`总共有 ${allProducts.length} 个产品`);
    console.log('\n前20个产品：');
    allProducts.slice(0, 20).forEach((p, index) => {
      console.log(`${index + 1}. ${p.name} - 分类: ${p.category_name} - 销量: ${p.sales} - 创建时间: ${p.created_at}`);
    });
    
    console.log('\n=== 查询手工艺品分类的产品 ===');
    const [craftProducts] = await db.query(`
      SELECT p.id, p.name, p.sales, p.created_at, c.name as category_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.status = 'active' AND c.name = '手工艺品'
      ORDER BY p.sales DESC, p.created_at DESC
    `);
    
    console.log(`手工艺品分类有 ${craftProducts.length} 个产品：`);
    craftProducts.forEach((p, index) => {
      console.log(`${index + 1}. ${p.name} - 销量: ${p.sales} - 创建时间: ${p.created_at}`);
    });
    
    console.log('\n=== 查询包含"芒编"的产品 ===');
    const [mangProducts] = await db.query(`
      SELECT p.id, p.name, p.sales, p.created_at, c.name as category_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.status = 'active' AND p.name LIKE '%芒编%'
    `);
    
    console.log(`包含"芒编"的产品有 ${mangProducts.length} 个：`);
    mangProducts.forEach((p, index) => {
      console.log(`${index + 1}. ${p.name} - 分类: ${p.category_name} - 销量: ${p.sales} - 创建时间: ${p.created_at}`);
    });
    
    process.exit(0);
  } catch (error) {
    console.error('查询失败:', error);
    process.exit(1);
  }
}

checkProducts();

