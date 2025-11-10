require('dotenv').config();
const mysql = require('mysql2/promise');

async function updateFarmers() {
  let connection;
  
  try {
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'rural_ecommerce',
      charset: 'utf8mb4'
    });

    console.log('已连接到数据库');

    // 添加缺失的字段
    console.log('添加缺失的字段...');

    const fieldsToAdd = [
      'ADD COLUMN address VARCHAR(255)',
      'ADD COLUMN certifications TEXT',
      'ADD COLUMN rating DECIMAL(2,1) DEFAULT 5.0',
      'ADD COLUMN total_sales INT DEFAULT 0'
    ];

    for (const field of fieldsToAdd) {
      try {
        await connection.execute(`ALTER TABLE farmers ${field}`);
        console.log(`已添加字段: ${field}`);
      } catch (error) {
        // 如果字段已存在，忽略错误
        if (error.code === 'ER_DUP_FIELDNAME') {
          console.log(`字段已存在: ${field}`);
        } else {
          console.log(`添加字段失败: ${field}`, error.message);
        }
      }
    }

    // 更新农户数据
    console.log('更新农户数据...');
    
    const farmers = [
      {
        id: 1,
        address: '博白县江宁镇四联村',
        avatar: '/images/farmers/farmer1.jpg',
        certifications: JSON.stringify(['富硒认证', '绿色食品认证']),
        rating: 4.9,
        total_sales: 3856,
        description: '从事富硒农产品种植20年，专注空心菜、芋苗等绿色蔬菜种植。'
      },
      {
        id: 2,
        address: '博白县江宁镇',
        avatar: '/images/farmers/farmer2.jpg',
        certifications: JSON.stringify(['富硒认证', '有机认证']),
        rating: 4.8,
        total_sales: 6523,
        description: '富硒大米和热带水果种植专业户，拥有200亩种植基地。'
      },
      {
        id: 3,
        address: '博白县四联村',
        avatar: '/images/farmers/farmer3.jpg',
        certifications: JSON.stringify(['非遗传承人']),
        rating: 4.7,
        total_sales: 5867,
        description: '传统腌制食品和调味品制作传承人，专注萝卜干、黄瓜皮等传统客家小吃制作。'
      },
      {
        id: 4,
        address: '博白县江宁镇',
        avatar: '/images/farmers/farmer5.jpg',
        certifications: JSON.stringify(['绿色食品认证']),
        rating: 4.8,
        total_sales: 4245,
        description: '特色农产品种植大户，拥有300亩种植基地，主营八角、香蒜等特色产品。'
      },
      {
        id: 5,
        address: '博白县',
        avatar: '/images/farmers/farmer10.jpg',
        certifications: JSON.stringify(['养殖许可证', '绿色食品认证']),
        rating: 4.9,
        total_sales: 4234,
        description: '畜禽养殖和水产养殖专业户，采用现代化养殖技术。'
      },
      {
        id: 6,
        address: '博白县江宁镇四联村',
        avatar: '/images/farmers/farmer13.jpg',
        certifications: JSON.stringify(['非遗传承人']),
        rating: 5.0,
        total_sales: 867,
        description: '芒编工艺传承人，"中国编织工艺品之都"核心成员，手工编织出口品质。'
      }
    ];

    for (const farmer of farmers) {
      await connection.execute(
        `UPDATE farmers 
         SET address = ?, avatar = ?, certifications = ?, rating = ?, total_sales = ?, description = ?
         WHERE id = ?`,
        [farmer.address, farmer.avatar, farmer.certifications, farmer.rating, farmer.total_sales, farmer.description, farmer.id]
      );
      console.log(`已更新农户: ${farmer.id}`);
    }

    console.log('所有农户数据更新完成！');

  } catch (error) {
    console.error('更新农户数据失败:', error);
    throw error;
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

updateFarmers()
  .then(() => {
    console.log('更新成功完成');
    process.exit(0);
  })
  .catch((error) => {
    console.error('更新失败:', error);
    process.exit(1);
  });

