import { defineStore } from 'pinia'
import { cartAPI } from '../api'
import { useUserStore } from './user'

export const useCartStore = defineStore('cart', {
  state: () => ({
    items: [],
    loading: false
  }),

  getters: {
    // 购物车商品总数
    totalItems: (state) => {
      return state.items.reduce((total, item) => total + item.quantity, 0)
    },

    // 购物车总价
    totalPrice: (state) => {
      return state.items.reduce((total, item) => {
        return total + (item.price * item.quantity)
      }, 0)
    }
  },

  actions: {
    // 获取购物车
    async fetchCart() {
      const userStore = useUserStore()
      if (!userStore.isLoggedIn) {
        this.items = []
        return
      }

      this.loading = true
      try {
        const response = await cartAPI.getCart()
        if (response.success) {
          this.items = response.data
        }
      } catch (error) {
        console.error('获取购物车错误:', error)
      } finally {
        this.loading = false
      }
    },

    // 添加商品到购物车
    async addToCart(product) {
      const userStore = useUserStore()
      if (!userStore.isLoggedIn) {
        throw new Error('请先登录')
      }

      try {
        await cartAPI.addToCart({
          productId: product.id,
          specId: product.specId,
          quantity: product.quantity || 1
        })

        // 重新获取购物车
        await this.fetchCart()
      } catch (error) {
        console.error('添加购物车错误:', error)
        throw error
      }
    },

    // 更新商品数量
    async updateQuantity(cartItemId, quantity) {
      try {
        await cartAPI.updateQuantity(cartItemId, quantity)

        // 更新本地状态
        const item = this.items.find(item => item.cartItemId === cartItemId)
        if (item) {
          item.quantity = quantity
        }
      } catch (error) {
        console.error('更新购物车错误:', error)
        throw error
      }
    },

    // 从购物车移除商品
    async removeFromCart(cartItemId) {
      try {
        await cartAPI.removeItem(cartItemId)

        // 更新本地状态
        this.items = this.items.filter(item => item.cartItemId !== cartItemId)
      } catch (error) {
        console.error('删除购物车商品错误:', error)
        throw error
      }
    },

    // 清空购物车
    async clearCart() {
      try {
        await cartAPI.clearCart()
        this.items = []
      } catch (error) {
        console.error('清空购物车错误:', error)
        throw error
      }
    }
  }
})

