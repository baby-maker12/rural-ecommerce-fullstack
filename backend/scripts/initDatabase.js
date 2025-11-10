const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function initDatabase() {
  let connection;
  
  try {
    // 连接到MySQL（不指定数据库）
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      multipleStatements: true
    });

    console.log('已连接到MySQL服务器');

    // 读取并执行schema.sql
    const schemaPath = path.join(__dirname, '../database/schema.sql');
    let schemaSql = fs.readFileSync(schemaPath, 'utf8');

    // 生成密码哈希
    const hashedPassword = await bcrypt.hash('123456', 10);
    
    // 替换密码占位符
    schemaSql = schemaSql.replace(/\$2b\$10\$YourHashedPasswordHere/g, hashedPassword);

    // 执行schema
    await connection.query(schemaSql);
    console.log('数据库结构创建成功');

    // 切换到目标数据库
    await connection.query(`USE ${process.env.DB_NAME || 'rural_ecommerce'}`);

    // 插入产品数据
    await insertProducts(connection);

    console.log('数据库初始化完成！');
    console.log('默认账号信息：');
    console.log('管理员 - 用户名: admin, 密码: 123456');
    console.log('买家 - 用户名: buyer, 密码: 123456');
    console.log('农户账号 - 用户名: 李建国/陈秀梅/黄志强/张丽华/王德福/何江涛, 密码: 123456');

  } catch (error) {
    console.error('数据库初始化失败:', error);
    throw error;
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

async function insertProducts(connection) {
  console.log('开始插入产品数据...');

  const products = [
    {
      name: '博白小叶空心菜',
      category_id: 2,
      farmer_id: 1,
      price: 8.8,
      original_price: 12.0,
      image: '/images/products/空心菜.jpg',
      description: '博白小叶蕹最佳，茎长叶少，断口卷缩似喇叭。煮熟后次日仍青绿。水烫/猛火炒讲究火候，口感清脆爽口，消暑解毒。仅县城郊十几公里内水田可种植，引种易变异。',
      origin: '广西博白县南亚热带气候区',
      stock: 1000,
      sales: 856,
      rating: 4.9,
      features: JSON.stringify(['消暑解毒', '清脆爽口', '次日仍青绿']),
      nutrition_value: '博白蕹菜具有清暑解毒、消食去腻、生津、消炎的功效。便秘者食用后能使大便畅通，对高血压病人也有一定的疗养作用。',
      usage_method: '烹调方法主要有水烫法和猛火炒，两种方法都十分讲究火候。博白人多是将蕹菜洗净后，置开水中烫煮二三分钟，捞出挤水，配以蒜米、香油、辣椒等调料，十分清脆爽口。',
      storage_method: '鲜菜建议冷藏，并尽快食用。',
      specs: [
        { spec_name: '500g', price: 8.8, original_price: 12.0, stock: 300 },
        { spec_name: '1kg', price: 16.8, original_price: 22.0, stock: 400 },
        { spec_name: '2kg', price: 31.8, original_price: 42.0, stock: 300 }
      ]
    },
    {
      name: '博白香米（富硒大米）',
      category_id: 2,
      farmer_id: 2,
      price: 28.8,
      original_price: 38.0,
      image: '/images/products/富硒大米.jpg',
      description: '硒含量40~300微克/千克（普通米35μg），含硒蛋白形式。全国富硒示范基地。博白富硒土壤占耕地45.54%，认证28个富硒产品，"博白香米"为品牌代表。',
      origin: '广西博白县富硒土壤基地',
      stock: 500,
      sales: 623,
      rating: 4.8,
      features: JSON.stringify(['富硒认证', '全国示范基地', '含硒蛋白']),
      nutrition_value: '富硒大米是由富硒稻谷加工而成的大米，其硒含量需符合相关标准。硒元素对人体健康有重要作用，具有抗氧化、增强免疫力等益处。',
      usage_method: '煮熟食用，清香可口。',
      storage_method: '置于阴凉干燥处密封保存，注意防潮防虫。',
      specs: [
        { spec_name: '2.5kg', price: 28.8, original_price: 38.0, stock: 150 },
        { spec_name: '5kg', price: 55.8, original_price: 72.0, stock: 200 },
        { spec_name: '10kg', price: 108.0, original_price: 138.0, stock: 150 }
      ]
    },
    {
      name: '博白芋苗',
      category_id: 2,
      farmer_id: 1,
      price: 12.8,
      original_price: 16.0,
      image: '/images/products/芋苗.jpg',
      description: '宽肠胃养肌肤，传统腌制食用。破瘀血止渴，和鱼煮能下气补虚。现代化深加工基地，"公司+合作社+农户"模式，签约基地400亩。',
      origin: '广西博白县',
      stock: 800,
      sales: 345,
      rating: 4.7,
      features: JSON.stringify(['传统腌制', '养肌肤', '下气补虚']),
      nutrition_value: '博白酸芋苗是博白人的"乡愁"食品，2020年"博白芋苗"成功注册国家地理标志证明商标。',
      usage_method: '采用传统工艺制作，使用淘米水进行两次腌制，配以适量的食用盐。腌制好的酸芋苗可生吃、可煮熟或作佐料，是暑天吃粥的上好小菜。',
      storage_method: '腌制芋苗需密封，并存放于阴凉干燥处或冷藏，以防变质和串味。',
      specs: [
        { spec_name: '500g', price: 12.8, original_price: 16.0, stock: 250 },
        { spec_name: '1kg', price: 23.8, original_price: 30.0, stock: 300 },
        { spec_name: '2kg', price: 45.8, original_price: 58.0, stock: 250 }
      ]
    }
  ];

  for (const product of products) {
    const specs = product.specs;
    delete product.specs;

    // 插入产品
    const [result] = await connection.query('INSERT INTO products SET ?', product);
    const productId = result.insertId;

    // 插入规格
    for (const spec of specs) {
      await connection.query(
        'INSERT INTO product_specs (product_id, spec_name, price, original_price, stock) VALUES (?, ?, ?, ?, ?)',
        [productId, spec.spec_name, spec.price, spec.original_price, spec.stock]
      );
    }

    // 插入图片
    await connection.query(
      'INSERT INTO product_images (product_id, image_url, sort_order) VALUES (?, ?, ?)',
      [productId, product.image, 0]
    );

    console.log(`已插入产品: ${product.name}`);
  }

  console.log('产品数据插入完成');
}

// 运行初始化
initDatabase()
  .then(() => {
    console.log('初始化成功完成');
    process.exit(0);
  })
  .catch((error) => {
    console.error('初始化失败:', error);
    process.exit(1);
  });

