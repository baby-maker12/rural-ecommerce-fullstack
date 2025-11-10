# 博白县农村电商平台 - 后端API

基于 Node.js + Express + MySQL 的后端服务

## 环境要求

- Node.js >= 14.0
- MySQL >= 5.7
- npm 或 yarn

## 快速开始

### 1. 安装依赖

```bash
cd backend
npm install
```

### 2. 配置环境变量

复制 `.env.example` 为 `.env` 并修改配置：

```bash
cp .env.example .env
```

编辑 `.env` 文件，配置数据库连接信息：

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=rural_ecommerce
JWT_SECRET=your_jwt_secret_key
```

### 3. 初始化数据库

```bash
npm run init-db
```

这将自动：
- 创建数据库和表结构
- 插入初始数据（分类、农户、用户、部分产品）
- 创建默认账号

### 4. 启动服务器

开发模式（自动重启）：
```bash
npm run dev
```

生产模式：
```bash
npm start
```

服务器将运行在 `http://localhost:3000`

## 默认账号

初始化后可使用以下账号登录：

- **管理员**: 用户名 `admin`, 密码 `123456`
- **买家**: 用户名 `buyer`, 密码 `123456`
- **农户**: 用户名 `李建国`/`陈秀梅`/`黄志强`/`张丽华`/`王德福`/`何江涛`, 密码 `123456`

## API 接口文档

### 认证接口

#### POST /api/auth/login
用户登录

请求体：
```json
{
  "username": "admin",
  "password": "123456"
}
```

响应：
```json
{
  "success": true,
  "message": "登录成功",
  "token": "jwt_token",
  "user": {
    "id": 1,
    "username": "admin",
    "name": "管理员",
    "role": "admin"
  }
}
```

#### POST /api/auth/register
用户注册

#### GET /api/auth/verify
验证token（需要Authorization header）

### 商品接口

#### GET /api/products
获取商品列表

查询参数：
- `category`: 分类名称
- `keyword`: 搜索关键词
- `page`: 页码（默认1）
- `limit`: 每页数量（默认20）
- `farmerId`: 农户ID

#### GET /api/products/hot
获取热门商品

#### GET /api/products/new
获取新品推荐

#### GET /api/products/:id
获取商品详情

### 分类接口

#### GET /api/categories
获取所有分类

### 购物车接口（需要认证）

#### GET /api/cart
获取购物车

#### POST /api/cart
添加商品到购物车

#### PUT /api/cart/:cartItemId
更新购物车商品数量

#### DELETE /api/cart/:cartItemId
删除购物车商品

#### DELETE /api/cart
清空购物车

### 订单接口（需要认证）

#### POST /api/orders
创建订单

#### GET /api/orders
获取订单列表

#### GET /api/orders/:id
获取订单详情

#### PUT /api/orders/:id/status
更新订单状态（管理员/农户）

#### PUT /api/orders/:id/tracking
添加物流信息（管理员/农户）

#### PUT /api/orders/:id/cancel
取消订单

#### GET /api/orders/stats/summary
获取订单统计（管理员）

### 农户接口

#### GET /api/farmers
获取农户列表

#### GET /api/farmers/:id
获取农户详情

### 故事接口

#### GET /api/stories
获取助农故事列表

#### GET /api/stories/:id
获取故事详情

### 用户接口（需要认证）

#### GET /api/users/me
获取当前用户信息

#### PUT /api/users/me
更新用户信息

## 认证说明

需要认证的接口需要在请求头中添加：

```
Authorization: Bearer <token>
```

## 项目结构

```
backend/
├── config/           # 配置文件
│   └── database.js   # 数据库配置
├── database/         # 数据库脚本
│   └── schema.sql    # 数据库结构
├── middleware/       # 中间件
│   └── auth.js       # 认证中间件
├── routes/           # 路由
│   ├── auth.js       # 认证路由
│   ├── products.js   # 商品路由
│   ├── categories.js # 分类路由
│   ├── cart.js       # 购物车路由
│   ├── orders.js     # 订单路由
│   ├── farmers.js    # 农户路由
│   ├── stories.js    # 故事路由
│   └── users.js      # 用户路由
├── scripts/          # 脚本
│   └── initDatabase.js # 数据库初始化脚本
├── public/           # 静态文件
│   └── images/       # 图片资源
├── uploads/          # 上传文件
├── .env.example      # 环境变量示例
├── package.json      # 项目配置
├── server.js         # 服务器入口
└── README.md         # 说明文档
```

## 注意事项

1. 确保MySQL服务已启动
2. 首次运行前必须执行数据库初始化
3. 生产环境请修改JWT_SECRET为复杂的随机字符串
4. 图片资源需要放在 `public/images/products/` 目录下

