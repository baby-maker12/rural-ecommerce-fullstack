import { defineStore } from 'pinia'
import { orderAPI } from '../api'
import { useUserStore } from './user'

export const useOrdersStore = defineStore('orders', {
  state: () => ({
    orders: [],
    loading: false,
    error: null
  }),
  
  getters: {
    // 根据用户角色获取订单
    getOrdersByRole: (state) => (userId, role) => {
      // 这个getter现在主要用于兼容性，实际数据已经在后端过滤
      return state.orders
    },
    
    // 根据ID获取订单
    getOrderById: (state) => (id) => {
      return state.orders.find(order => order.id === parseInt(id))
    },
    
    // 根据状态获取订单
    getOrdersByStatus: (state) => (status) => {
      if (!status || status === 'all') {
        return state.orders
      }
      return state.orders.filter(order => order.status === status)
    },
    
    // 待处理订单数量
    pendingOrdersCount: (state) => {
      return state.orders.filter(order => order.status === 'pending').length
    },
    
    // 订单统计
    orderStats: (state) => {
      const stats = {
        total: state.orders.length,
        pending: 0,
        paid: 0,
        shipped: 0,
        completed: 0,
        cancelled: 0,
        totalAmount: 0
      }
      
      state.orders.forEach(order => {
        stats[order.status] = (stats[order.status] || 0) + 1
        if (order.status !== 'cancelled') {
          stats.totalAmount += parseFloat(order.total_amount || order.totalAmount || 0)
        }
      })
      
      return stats
    }
  },
  
  actions: {
    // 获取订单列表
    async fetchOrders(params = {}) {
      this.loading = true
      this.error = null
      try {
        const response = await orderAPI.getAll(params)
        if (response.success) {
          this.orders = response.data
        }
      } catch (error) {
        this.error = error.message || '获取订单列表失败'
        console.error('获取订单列表错误:', error)
      } finally {
        this.loading = false
      }
    },

    // 获取订单详情
    async fetchOrderById(id) {
      try {
        const response = await orderAPI.getById(id)
        if (response.success) {
          return response.data
        }
      } catch (error) {
        console.error('获取订单详情错误:', error)
        throw error
      }
    },

    // 创建订单
    async createOrder(orderData) {
      try {
        const response = await orderAPI.create(orderData)
        if (response.success) {
          // 重新获取订单列表
          await this.fetchOrders()
          return response.data
        }
      } catch (error) {
        console.error('创建订单错误:', error)
        throw error
      }
    },
    
    // 更新订单状态
    async updateOrderStatus(orderId, status) {
      try {
        const response = await orderAPI.updateStatus(orderId, status)
        if (response.success) {
          // 更新本地状态
          const order = this.getOrderById(orderId)
          if (order) {
            order.status = status
            order.updatedAt = new Date().toISOString()
            
            // 添加状态变更时间戳
            if (status === 'paid') {
              order.paidAt = new Date().toISOString()
            } else if (status === 'shipped') {
              order.shippedAt = new Date().toISOString()
            } else if (status === 'completed') {
              order.completedAt = new Date().toISOString()
            } else if (status === 'cancelled') {
              order.cancelledAt = new Date().toISOString()
            }
          }
          return true
        }
        return false
      } catch (error) {
        console.error('更新订单状态错误:', error)
        throw error
      }
    },
    
    // 更新订单信息
    async updateOrder(orderId, data) {
      try {
        // 这个方法可能需要根据后端API调整
        const order = this.getOrderById(orderId)
        if (order) {
          Object.assign(order, data)
          order.updatedAt = new Date().toISOString()
          return true
        }
        return false
      } catch (error) {
        console.error('更新订单错误:', error)
        throw error
      }
    },
    
    // 取消订单
    async cancelOrder(orderId, reason) {
      try {
        const response = await orderAPI.cancel(orderId, reason)
        if (response.success) {
          const order = this.getOrderById(orderId)
          if (order) {
            order.status = 'cancelled'
            order.cancelReason = reason
            order.cancelledAt = new Date().toISOString()
            order.updatedAt = new Date().toISOString()
          }
          return true
        }
        return false
      } catch (error) {
        console.error('取消订单错误:', error)
        throw error
      }
    },
    
    // 删除订单
    async deleteOrder(orderId) {
      try {
        // 注意：后端可能没有删除订单的API，这里保留方法以兼容
        const index = this.orders.findIndex(order => order.id === orderId)
        if (index !== -1) {
          this.orders.splice(index, 1)
          return true
        }
        return false
      } catch (error) {
        console.error('删除订单错误:', error)
        throw error
      }
    },
    
    // 添加物流信息
    async addTrackingInfo(orderId, trackingInfo) {
      try {
        const response = await orderAPI.addTracking(orderId, trackingInfo)
        if (response.success) {
          const order = this.getOrderById(orderId)
          if (order) {
            order.trackingNo = trackingInfo.trackingNo
            order.trackingCompany = trackingInfo.trackingCompany
            order.updatedAt = new Date().toISOString()
          }
          return true
        }
        return false
      } catch (error) {
        console.error('添加物流信息错误:', error)
        throw error
      }
    },

    // 获取订单统计（管理员）
    async fetchOrderStats() {
      try {
        const response = await orderAPI.getStats()
        if (response.success) {
          return response.data
        }
      } catch (error) {
        console.error('获取订单统计错误:', error)
        throw error
      }
    }
  }
})

