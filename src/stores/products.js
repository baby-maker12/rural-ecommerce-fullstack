import { defineStore } from 'pinia'
import { productAPI, categoryAPI } from '../api'

export const useProductsStore = defineStore('products', {
  state: () => ({
    products: [],
    categories: [],
    loading: false,
    error: null
  }),
  
  getters: {
    // 根据分类获取商品
    getProductsByCategory: (state) => (category) => {
      if (!category || category === '全部商品') {
        return state.products
      }
      return state.products.filter(p => p.category_name === category || p.category === category)
    },
    
    // 根据ID获取商品
    getProductById: (state) => (id) => {
      return state.products.find(p => p.id === parseInt(id))
    },
    
    // 热门商品
    hotProducts: (state) => {
      return state.products.slice(0, 6)
    },
    
    // 新品推荐
    newProducts: (state) => {
      return state.products.slice(0, 4)
    }
  },
  
  actions: {
    // 获取所有商品
    async fetchProducts(params = {}) {
      this.loading = true
      this.error = null
      try {
        const response = await productAPI.getAll(params)
        if (response.success) {
          this.products = response.data
        }
      } catch (error) {
        this.error = error.message || '获取商品列表失败'
        console.error('获取商品列表错误:', error)
      } finally {
        this.loading = false
      }
    },

    // 获取热门商品
    async fetchHotProducts(limit = 6) {
      try {
        const response = await productAPI.getHot(limit)
        if (response.success) {
          this.products = response.data
        }
      } catch (error) {
        console.error('获取热门商品错误:', error)
      }
    },

    // 获取新品推荐
    async fetchNewProducts(limit = 4) {
      try {
        const response = await productAPI.getNew(limit)
        if (response.success) {
          this.products = response.data
        }
      } catch (error) {
        console.error('获取新品推荐错误:', error)
      }
    },

    // 获取商品详情
    async fetchProductById(id) {
      try {
        const response = await productAPI.getById(id)
        if (response.success) {
          // 更新或添加到products数组中
          const index = this.products.findIndex(p => p.id === response.data.id)
          if (index !== -1) {
            this.products[index] = response.data
          } else {
            this.products.push(response.data)
          }
          return response.data
        }
      } catch (error) {
        console.error('获取商品详情错误:', error)
        throw error
      }
    },

    // 获取分类列表
    async fetchCategories() {
      try {
        const response = await categoryAPI.getAll()
        if (response.success) {
          this.categories = response.data
        }
      } catch (error) {
        console.error('获取分类列表错误:', error)
      }
    },
    
    // 搜索商品
    async searchProducts(keyword) {
      if (!keyword) {
        await this.fetchProducts()
        return this.products
      }
      
      await this.fetchProducts({ keyword })
      return this.products
    }
  }
})

