import { defineStore } from 'pinia'
import { farmerAPI } from '../api'

export const useFarmersStore = defineStore('farmers', {
  state: () => ({
    farmers: [],
    loading: false
  }),

  getters: {
    // 根据ID获取农户信息
    getFarmerById: (state) => (id) => {
      return state.farmers.find(farmer => farmer.id === parseInt(id))
    },

    // 获取评分最高的农户
    topRatedFarmers: (state) => {
      return [...state.farmers].sort((a, b) => b.rating - a.rating).slice(0, 5)
    },

    // 获取销量最高的农户
    topSellingFarmers: (state) => {
      return [...state.farmers].sort((a, b) => b.totalSales - a.totalSales).slice(0, 5)
    }
  },

  actions: {
    // 获取所有农户
    async fetchFarmers() {
      this.loading = true
      try {
        const response = await farmerAPI.getAll()
        if (response.success) {
          this.farmers = response.data
        }
      } catch (error) {
        console.error('获取农户列表错误:', error)
      } finally {
        this.loading = false
      }
    },

    // 获取农户详情
    async fetchFarmerById(id) {
      try {
        const response = await farmerAPI.getById(id)
        if (response.success) {
          // 更新或添加到farmers数组中
          const index = this.farmers.findIndex(f => f.id === response.data.id)
          if (index !== -1) {
            this.farmers[index] = response.data
          } else {
            this.farmers.push(response.data)
          }
          return response.data
        }
      } catch (error) {
        console.error('获取农户详情错误:', error)
        throw error
      }
    }
  }
})

