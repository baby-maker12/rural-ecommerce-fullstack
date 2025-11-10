const db = require('./config/database');

async function checkCrafts() {
  try {
    // 检查手工艺品分类
    const [categories] = await db.query("SELECT * FROM categories WHERE name = '手工艺品'");
    console.log('手工艺品分类:', categories);

    if (categories.length > 0) {
      const categoryId = categories[0].id;
      
      // 检查该分类下的产品
      const [products] = await db.query(`
        SELECT p.id, p.name, p.category_id, c.name as category_name 
        FROM products p 
        LEFT JOIN categories c ON p.category_id = c.id 
        WHERE p.category_id = ?
      `, [categoryId]);
      
      console.log(`\n手工艺品分类(ID: ${categoryId})下的产品:`, products);
    }

    // 检查所有产品及其分类
    const [allProducts] = await db.query(`
      SELECT p.id, p.name, p.category_id, c.name as category_name 
      FROM products p 
      LEFT JOIN categories c ON p.category_id = c.id
    `);
    
    console.log('\n所有产品及其分类:');
    allProducts.forEach(p => {
      console.log(`- ${p.name} (category_id: ${p.category_id}, category_name: ${p.category_name})`);
    });

    process.exit(0);
  } catch (error) {
    console.error('错误:', error);
    process.exit(1);
  }
}

checkCrafts();

