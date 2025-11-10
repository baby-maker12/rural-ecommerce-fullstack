# 博白县农村电商平台 - 全栈版本

这是一个完整的农村电商平台，使用 Vue 3 + Node.js + MySQL 构建。

## 🌟 功能特点

- **买家端**：浏览商品、购物车、下单、查看订单
- **农户端**：管理商品、查看订单、发布农产品
- **管理员端**：管理用户、商品、订单、统计数据
- **富硒特产**：展示博白县特色农产品

## 🛠️ 技术栈

### 前端
- Vue 3
- Vite
- Element Plus
- Pinia (状态管理)
- Vue Router
- Axios

### 后端
- Node.js
- Express.js
- MySQL
- JWT 认证
- bcryptjs (密码加密)

## 📦 本地开发

### 前置要求
- Node.js 18+
- MySQL 8.0+

### 安装依赖

```bash
# 安装前端依赖
npm install

# 安装后端依赖
cd backend
npm install
```

### 配置数据库

1. 创建 MySQL 数据库
2. 复制 `backend/.env.example` 为 `backend/.env`
3. 修改数据库配置

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=rural_ecommerce_fullstack
```

### 初始化数据库

```bash
cd backend
npm run init-db
```

### 启动开发服务器

```bash
# 启动后端 (端口 3000)
cd backend
npm run dev

# 启动前端 (端口 5173)
npm run dev
```

访问 http://localhost:5173

## 🔑 测试账号

所有账号密码都是：**123456**

### 农户账号
- 陈秀梅 (有8个产品)
- 李建国
- 黄志强
- 张丽华
- 王德福
- 何江涛

### 其他账号
- 买家：buyer
- 管理员：admin

## 🚀 部署

### Railway 部署

1. 推送代码到 GitHub
2. 在 Railway 创建新项目
3. 连接 GitHub 仓库
4. 添加 MySQL 数据库服务
5. 配置环境变量
6. 自动部署

### 环境变量配置

在 Railway 中配置以下环境变量：

```
DB_HOST=<Railway MySQL Host>
DB_PORT=3306
DB_USER=<Railway MySQL User>
DB_PASSWORD=<Railway MySQL Password>
DB_NAME=railway
PORT=3000
NODE_ENV=production
JWT_SECRET=<随机生成的密钥>
CORS_ORIGIN=*
```

## 📊 数据统计

- 4 个商品分类
- 23 个农产品
- 6 个农户
- 完整的订单和购物车系统

## 📝 License

MIT

