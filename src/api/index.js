import axios from 'axios'

// 创建axios实例
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api',
  timeout: 10000
})

// 请求拦截器 - 添加token
api.interceptors.request.use(
  config => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  error => {
    return Promise.reject(error)
  }
)

// 响应拦截器 - 处理错误
api.interceptors.response.use(
  response => {
    return response.data
  },
  error => {
    if (error.response) {
      // 401 未授权 - 清除token并跳转登录
      if (error.response.status === 401) {
        localStorage.removeItem('token')
        localStorage.removeItem('userInfo')
        localStorage.removeItem('userRole')
        window.location.href = '/login'
      }
      return Promise.reject(error.response.data)
    }
    return Promise.reject(error)
  }
)

// 认证API
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  verify: () => api.get('/auth/verify')
}

// 商品API
export const productAPI = {
  getAll: (params) => api.get('/products', { params }),
  getHot: (limit = 6) => api.get('/products/hot', { params: { limit } }),
  getNew: (limit = 4) => api.get('/products/new', { params: { limit } }),
  getById: (id) => api.get(`/products/${id}`)
}

// 分类API
export const categoryAPI = {
  getAll: () => api.get('/categories')
}

// 购物车API
export const cartAPI = {
  getCart: () => api.get('/cart'),
  addToCart: (data) => api.post('/cart', data),
  updateQuantity: (cartItemId, quantity) => api.put(`/cart/${cartItemId}`, { quantity }),
  removeItem: (cartItemId) => api.delete(`/cart/${cartItemId}`),
  clearCart: () => api.delete('/cart')
}

// 订单API
export const orderAPI = {
  create: (orderData) => api.post('/orders', orderData),
  getAll: (params) => api.get('/orders', { params }),
  getById: (id) => api.get(`/orders/${id}`),
  updateStatus: (id, status) => api.put(`/orders/${id}/status`, { status }),
  addTracking: (id, trackingInfo) => api.put(`/orders/${id}/tracking`, trackingInfo),
  cancel: (id, reason) => api.put(`/orders/${id}/cancel`, { reason }),
  getStats: () => api.get('/orders/stats/summary')
}

// 农户API
export const farmerAPI = {
  getAll: () => api.get('/farmers'),
  getById: (id) => api.get(`/farmers/${id}`)
}

// 故事API
export const storyAPI = {
  getAll: () => api.get('/stories'),
  getById: (id) => api.get(`/stories/${id}`)
}

// 用户API
export const userAPI = {
  getMe: () => api.get('/users/me'),
  updateMe: (data) => api.put('/users/me', data)
}

export default api

