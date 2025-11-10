require('dotenv').config();
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

async function addMoreProducts() {
  let connection;
  
  try {
    // 连接数据库
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'rural_ecommerce',
      charset: 'utf8mb4'
    });

    console.log('已连接到数据库');

    // 更多产品数据
    const products = [
      {
        name: '博白桂圆',
        category_id: 3, // 热带水果
        farmer_id: 1,
        price: 38.8,
        original_price: 48.0,
        description: '博白桂圆肉厚核小，肉质嫩滑，味道清甜，营养丰富。华南四大珍果之一，地理标志产品。',
        origin: '广西博白县',
        stock: 500,
        sales: 432,
        rating: 4.9,
        image: '/images/products/桂圆.jpg',
        features: '华南四大珍果,肉厚核小,营养丰富',
        nutrition_value: '富含葡萄糖、蔗糖、蛋白质、维生素和矿物质，具有补益心脾、养血安神的功效。',
        usage_method: '可鲜食，也可晒干泡茶、煲汤、煮粥。',
        storage_method: '鲜果冷藏保存，干果密封常温保存。'
      },
      {
        name: '博白荔枝',
        category_id: 3,
        farmer_id: 2,
        price: 28.8,
        original_price: 38.0,
        description: '博白荔枝果大肉厚，核小汁多，清甜爽口。南亚热带气候培育，品质优良。',
        origin: '广西博白县',
        stock: 600,
        sales: 523,
        rating: 4.8,
        image: '/images/products/荔枝.jpg',
        features: '果大肉厚,核小汁多,清甜爽口',
        nutrition_value: '富含维生素C、葡萄糖、蛋白质等，有补脾益肝、生津止渴的功效。',
        usage_method: '鲜食为主，也可制作荔枝干、荔枝酒。',
        storage_method: '冷藏保存，尽快食用。'
      },
      {
        name: '博白沙糖桔',
        category_id: 3,
        farmer_id: 3,
        price: 18.8,
        original_price: 25.0,
        description: '博白沙糖桔皮薄肉嫩，汁多味甜，无核或少核，深受消费者喜爱。',
        origin: '广西博白县',
        stock: 800,
        sales: 678,
        rating: 4.9,
        image: '/images/products/沙糖桔.jpg',
        features: '皮薄肉嫩,汁多味甜,无核少核',
        nutrition_value: '富含维生素C、胡萝卜素、钙、磷等，有润肺止咳、化痰的功效。',
        usage_method: '鲜食，也可榨汁。',
        storage_method: '常温通风保存，避免挤压。'
      },
      {
        name: '博白杨桃',
        category_id: 3,
        farmer_id: 4,
        price: 15.8,
        original_price: 22.0,
        description: '博白杨桃果大肉脆，酸甜适中，富含维生素C，具有清热解毒的功效。',
        origin: '广西博白县',
        stock: 400,
        sales: 234,
        rating: 4.7,
        image: '/images/products/杨桃.jpg',
        features: '果大肉脆,酸甜适中,清热解毒',
        nutrition_value: '富含维生素C、有机酸、糖类等，有清热生津、利尿解毒的功效。',
        usage_method: '鲜食、榨汁、制作果脯。',
        storage_method: '冷藏保存。'
      },
      {
        name: '博白百香果',
        category_id: 3,
        farmer_id: 5,
        price: 22.8,
        original_price: 30.0,
        description: '博白百香果香味浓郁，酸甜可口，富含多种维生素和氨基酸。',
        origin: '广西博白县',
        stock: 500,
        sales: 456,
        rating: 4.8,
        image: '/images/products/百香果.jpg',
        features: '香味浓郁,酸甜可口,营养丰富',
        nutrition_value: '富含维生素C、维生素A、蛋白质、氨基酸等，有提神醒脑、美容养颜的功效。',
        usage_method: '鲜食、泡水、制作果汁、甜品。',
        storage_method: '常温保存或冷藏。'
      },
      {
        name: '博白波罗蜜',
        category_id: 3,
        farmer_id: 6,
        price: 45.8,
        original_price: 58.0,
        description: '博白波罗蜜果大肉厚，香甜可口，是世界著名热带水果之一。',
        origin: '广西博白县',
        stock: 200,
        sales: 156,
        rating: 4.9,
        image: '/images/products/波罗蜜.jpg',
        features: '果大肉厚,香甜可口,热带珍果',
        nutrition_value: '富含糖类、蛋白质、维生素B、维生素C等，有补中益气、生津止渴的功效。',
        usage_method: '鲜食为主，果核可煮食。',
        storage_method: '未熟果常温保存，熟果冷藏。'
      },
      {
        name: '博白黑皮甘蔗',
        category_id: 3,
        farmer_id: 1,
        price: 8.8,
        original_price: 12.0,
        description: '博白黑皮甘蔗皮薄汁多，清甜爽口，是冬季最受欢迎的水果之一。',
        origin: '广西博白县',
        stock: 1000,
        sales: 789,
        rating: 4.8,
        image: '/images/products/黑皮甘蔗.jpg',
        features: '皮薄汁多,清甜爽口,冬季佳品',
        nutrition_value: '富含糖分、水分、维生素、矿物质等，有清热润燥、生津止渴的功效。',
        usage_method: '削皮鲜食，也可榨汁。',
        storage_method: '阴凉通风处保存。'
      },
      {
        name: '博白香蒜',
        category_id: 2,
        farmer_id: 2,
        price: 18.8,
        original_price: 25.0,
        description: '博白香蒜蒜香浓郁，辛辣适中，富硒含量高，具有很好的保健功效。',
        origin: '广西博白县富硒土壤',
        stock: 600,
        sales: 567,
        rating: 4.9,
        image: '/images/products/香蒜.jpg',
        features: '蒜香浓郁,富硒产品,保健佳品',
        nutrition_value: '富含硒元素、大蒜素、维生素等，有杀菌消炎、增强免疫力的功效。',
        usage_method: '调味、腌制、生食。',
        storage_method: '干燥通风处保存。'
      },
      {
        name: '博白线椒',
        category_id: 2,
        farmer_id: 3,
        price: 12.8,
        original_price: 18.0,
        description: '博白线椒细长鲜红，辣味适中，香味浓郁，是烹饪的好配料。',
        origin: '广西博白县',
        stock: 500,
        sales: 423,
        rating: 4.7,
        image: '/images/products/博白线椒.jpg',
        features: '细长鲜红,辣味适中,香味浓郁',
        nutrition_value: '富含维生素C、辣椒素等，有开胃消食、促进血液循环的功效。',
        usage_method: '炒菜、腌制、制作辣椒酱。',
        storage_method: '冷藏或晒干保存。'
      },
      {
        name: '博白八角',
        category_id: 4,
        farmer_id: 4,
        price: 35.8,
        original_price: 45.0,
        description: '博白八角香味浓郁，品质优良，是烹饪和药用的上等香料。',
        origin: '广西博白县',
        stock: 300,
        sales: 289,
        rating: 4.8,
        image: '/images/products/八角.jpg',
        features: '香味浓郁,品质优良,药食两用',
        nutrition_value: '含有挥发油、茴香醚等，有温阳散寒、理气止痛的功效。',
        usage_method: '炖肉、卤制、煲汤。',
        storage_method: '密封干燥保存。'
      },
      {
        name: '博白那林鱼',
        category_id: 4,
        farmer_id: 5,
        price: 58.8,
        original_price: 75.0,
        description: '博白那林鱼肉质鲜嫩，营养丰富，是博白特色水产品，地理标志产品。',
        origin: '广西博白县那林镇',
        stock: 200,
        sales: 178,
        rating: 4.9,
        image: '/images/products/那林鱼.jpg',
        features: '肉质鲜嫩,营养丰富,地理标志',
        nutrition_value: '富含优质蛋白质、不饱和脂肪酸、维生素等，有补虚养身、健脾开胃的功效。',
        usage_method: '清蒸、红烧、煲汤。',
        storage_method: '冷冻保存。'
      },
      {
        name: '博白烟霞鸡',
        category_id: 4,
        farmer_id: 6,
        price: 88.8,
        original_price: 108.0,
        description: '博白烟霞鸡肉质细嫩，味道鲜美，是博白传统名优特产。',
        origin: '广西博白县烟霞村',
        stock: 150,
        sales: 134,
        rating: 4.9,
        image: '/images/products/烟霞鸡.jpg',
        features: '肉质细嫩,味道鲜美,传统名产',
        nutrition_value: '富含蛋白质、氨基酸、维生素等，有温中益气、补虚填精的功效。',
        usage_method: '白切、清炖、煲汤。',
        storage_method: '冷藏或冷冻保存。'
      },
      {
        name: '博白凤山富硒狮头鹅',
        category_id: 4,
        farmer_id: 1,
        price: 128.8,
        original_price: 158.0,
        description: '博白凤山富硒狮头鹅体型硕大，肉质鲜美，富硒含量高，营养价值极高。',
        origin: '广西博白县凤山镇富硒土壤',
        stock: 100,
        sales: 89,
        rating: 5.0,
        image: '/images/products/凤山富硒狮头鹅.jpg',
        features: '体型硕大,富硒产品,营养极高',
        nutrition_value: '富含硒元素、优质蛋白质、不饱和脂肪酸等，有滋阴补虚、和胃止渴的功效。',
        usage_method: '烧鹅、卤鹅、煲汤。',
        storage_method: '冷冻保存。'
      },
      {
        name: '博白牛肉丸',
        category_id: 4,
        farmer_id: 2,
        price: 42.8,
        original_price: 55.0,
        description: '博白牛肉丸选用优质牛肉手工制作，口感Q弹，肉香浓郁。',
        origin: '广西博白县',
        stock: 400,
        sales: 567,
        rating: 4.8,
        image: '/images/products/牛肉丸.jpg',
        features: '手工制作,口感Q弹,肉香浓郁',
        nutrition_value: '富含蛋白质、氨基酸等，有补中益气、强筋健骨的功效。',
        usage_method: '打火锅、煮汤、煎炸。',
        storage_method: '冷冻保存。'
      },
      {
        name: '博白中华捻子酒',
        category_id: 4,
        farmer_id: 3,
        price: 68.8,
        original_price: 88.0,
        description: '博白中华捻子酒采用野生捻子果酿制，酒香醇厚，具有很好的保健功效。',
        origin: '广西博白县',
        stock: 300,
        sales: 234,
        rating: 4.9,
        image: '/images/products/中华捻子酒.jpg',
        features: '野生果酿,酒香醇厚,保健佳品',
        nutrition_value: '富含花青素、维生素等，有补血安神、滋补养颜的功效。',
        usage_method: '适量饮用，可温饮或冰镇。',
        storage_method: '阴凉避光处保存。'
      },
      {
        name: '博白柯西晒油',
        category_id: 4,
        farmer_id: 4,
        price: 38.8,
        original_price: 48.0,
        description: '博白柯西晒油采用传统工艺晒制，香味浓郁，是烹饪的好调料。',
        origin: '广西博白县柯西村',
        stock: 500,
        sales: 345,
        rating: 4.7,
        image: '/images/products/柯西晒油.jpg',
        features: '传统工艺,香味浓郁,烹饪佳品',
        nutrition_value: '富含不饱和脂肪酸、维生素E等，有降低胆固醇、保护心血管的功效。',
        usage_method: '炒菜、凉拌、蘸料。',
        storage_method: '密封避光保存。'
      },
      {
        name: '博白生晒黄瓜皮',
        category_id: 4,
        farmer_id: 5,
        price: 25.8,
        original_price: 35.0,
        description: '博白生晒黄瓜皮采用传统晒制工艺，口感爽脆，是下饭的好菜。',
        origin: '广西博白县',
        stock: 600,
        sales: 456,
        rating: 4.8,
        image: '/images/products/生晒黄瓜皮.jpg',
        features: '传统晒制,口感爽脆,下饭佳品',
        nutrition_value: '富含膳食纤维、维生素等，有清热利尿、开胃消食的功效。',
        usage_method: '直接食用或炒菜。',
        storage_method: '密封干燥保存。'
      },
      {
        name: '博白萝卜干',
        category_id: 4,
        farmer_id: 6,
        price: 18.8,
        original_price: 25.0,
        description: '博白萝卜干采用优质白萝卜晒制，香脆可口，是传统特色小吃。',
        origin: '广西博白县',
        stock: 700,
        sales: 589,
        rating: 4.7,
        image: '/images/products/萝卜干.jpg',
        features: '香脆可口,传统小吃,开胃消食',
        nutrition_value: '富含膳食纤维、维生素C等，有消食化积、清热解毒的功效。',
        usage_method: '直接食用、炒菜、煲粥。',
        storage_method: '密封干燥保存。'
      },
      {
        name: '博白彩椒腌制品',
        category_id: 4,
        farmer_id: 1,
        price: 22.8,
        original_price: 30.0,
        description: '博白彩椒腌制品色泽鲜艳，酸辣可口，是开胃下饭的好菜。',
        origin: '广西博白县',
        stock: 500,
        sales: 423,
        rating: 4.8,
        image: '/images/products/彩椒腌制品.jpg',
        features: '色泽鲜艳,酸辣可口,开胃下饭',
        nutrition_value: '富含维生素C、辣椒素等，有开胃消食、促进消化的功效。',
        usage_method: '直接食用或炒菜。',
        storage_method: '冷藏保存。'
      },
      {
        name: '博白芒编工艺品',
        category_id: 5,
        farmer_id: 2,
        price: 88.8,
        original_price: 120.0,
        description: '博白芒编工艺品采用传统手工编织，造型精美，是中国编织工艺品之都的代表作品。',
        origin: '广西博白县',
        stock: 200,
        sales: 156,
        rating: 4.9,
        image: '/images/products/芒编.jpg',
        features: '手工编织,造型精美,工艺精湛',
        nutrition_value: '无',
        usage_method: '装饰、收纳、送礼。',
        storage_method: '干燥通风处保存，避免潮湿。'
      }
    ];

    console.log('开始插入产品数据...');

    for (const product of products) {
      // 插入产品
      const [result] = await connection.execute(
        `INSERT INTO products (name, category_id, farmer_id, price, original_price, description, origin, stock, sales, rating, image, features, nutrition_value, usage_method, storage_method)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          product.name,
          product.category_id,
          product.farmer_id,
          product.price,
          product.original_price,
          product.description,
          product.origin,
          product.stock,
          product.sales,
          product.rating,
          product.image,
          product.features,
          product.nutrition_value,
          product.usage_method,
          product.storage_method
        ]
      );

      const productId = result.insertId;

      // 添加产品图片
      await connection.execute(
        `INSERT INTO product_images (product_id, image_url) VALUES (?, ?)`,
        [productId, product.image]
      );

      // 添加规格（部分产品）
      if (product.category_id === 2 || product.category_id === 3) {
        // 富硒食品和水果添加规格
        const specs = [
          { name: '500g', price: product.price, original_price: product.original_price },
          { name: '1kg', price: (product.price * 1.9).toFixed(2), original_price: (product.original_price * 1.9).toFixed(2) },
          { name: '2kg', price: (product.price * 3.6).toFixed(2), original_price: (product.original_price * 3.6).toFixed(2) }
        ];

        for (const spec of specs) {
          await connection.execute(
            `INSERT INTO product_specs (product_id, spec_name, price, original_price, stock) VALUES (?, ?, ?, ?, ?)`,
            [productId, spec.name, spec.price, spec.original_price, product.stock]
          );
        }
      }

      console.log(`已插入产品: ${product.name}`);
    }

    console.log('所有产品数据插入完成！');
    console.log(`共插入 ${products.length} 个产品`);

  } catch (error) {
    console.error('添加产品失败:', error);
    throw error;
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// 执行
addMoreProducts()
  .then(() => {
    console.log('添加产品成功完成');
    process.exit(0);
  })
  .catch((error) => {
    console.error('添加产品失败:', error);
    process.exit(1);
  });

