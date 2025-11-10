import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: () => import('../views/Home.vue'),
    meta: { title: '首页 - 助农商城' }
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/Login.vue'),
    meta: { title: '登录 - 助农商城' }
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('../views/Register.vue'),
    meta: { title: '注册 - 助农商城' }
  },
  {
    path: '/products',
    name: 'Products',
    component: () => import('../views/Products.vue'),
    meta: { title: '商品列表 - 助农商城' }
  },
  {
    path: '/product/:id',
    name: 'ProductDetail',
    component: () => import('../views/ProductDetail.vue'),
    meta: { title: '商品详情 - 助农商城' }
  },
  {
    path: '/stories',
    name: 'Stories',
    component: () => import('../views/Stories.vue'),
    meta: { title: '助农故事 - 助农商城' }
  },
  {
    path: '/story/:id',
    name: 'StoryDetail',
    component: () => import('../views/StoryDetail.vue'),
    meta: { title: '故事详情 - 助农商城' }
  },
  {
    path: '/cart',
    name: 'Cart',
    component: () => import('../views/Cart.vue'),
    meta: { title: '购物车 - 助农商城', requiresAuth: true }
  },
  {
    path: '/checkout',
    name: 'Checkout',
    component: () => import('../views/Checkout.vue'),
    meta: { title: '确认订单 - 助农商城', requiresAuth: true }
  },
  {
    path: '/order-success',
    name: 'OrderSuccess',
    component: () => import('../views/OrderSuccess.vue'),
    meta: { title: '订单成功 - 助农商城', requiresAuth: true }
  },
  {
    path: '/farmer',
    name: 'FarmerDashboard',
    component: () => import('../views/farmer/Dashboard.vue'),
    meta: { title: '农户中心 - 助农商城', requiresAuth: true, role: 'farmer' },
    children: [
      {
        path: 'products',
        name: 'FarmerProducts',
        component: () => import('../views/farmer/Products.vue'),
        meta: { title: '我的商品 - 助农商城' }
      },
      {
        path: 'products/add',
        name: 'FarmerAddProduct',
        component: () => import('../views/farmer/AddProduct.vue'),
        meta: { title: '发布商品 - 助农商城' }
      },
      {
        path: 'orders',
        name: 'FarmerOrders',
        component: () => import('../views/farmer/Orders.vue'),
        meta: { title: '订单管理 - 助农商城' }
      }
    ]
  },
  {
    path: '/admin',
    name: 'AdminDashboard',
    component: () => import('../views/admin/Dashboard.vue'),
    meta: { title: '管理后台 - 助农商城', requiresAuth: true, role: 'admin' },
    children: [
      {
        path: 'products',
        name: 'AdminProducts',
        component: () => import('../views/admin/Products.vue'),
        meta: { title: '商品管理 - 助农商城' }
      },
      {
        path: 'orders',
        name: 'AdminOrders',
        component: () => import('../views/admin/Orders.vue'),
        meta: { title: '订单管理 - 助农商城' }
      },
      {
        path: 'statistics',
        name: 'AdminStatistics',
        component: () => import('../views/admin/Statistics.vue'),
        meta: { title: '数据统计 - 助农商城' }
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫
router.beforeEach((to, from, next) => {
  // 设置页面标题
  document.title = to.meta.title || '助农商城'
  
  // 检查是否需要登录
  if (to.meta.requiresAuth) {
    const token = localStorage.getItem('token')
    if (!token) {
      next({ name: 'Login', query: { redirect: to.fullPath } })
      return
    }
    
    // 检查角色权限
    if (to.meta.role) {
      const userRole = localStorage.getItem('userRole')
      if (userRole !== to.meta.role) {
        next({ name: 'Home' })
        return
      }
    }
  }
  
  next()
})

export default router

