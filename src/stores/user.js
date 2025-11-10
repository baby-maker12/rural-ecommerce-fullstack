import { defineStore } from 'pinia'
import { authAPI } from '../api'

export const useUserStore = defineStore('user', {
  state: () => ({
    token: localStorage.getItem('token') || '',
    userInfo: JSON.parse(localStorage.getItem('userInfo') || '{}'),
    role: localStorage.getItem('userRole') || ''
  }),

  getters: {
    isLoggedIn: (state) => !!state.token,
    isFarmer: (state) => state.role === 'farmer',
    isAdmin: (state) => state.role === 'admin',
    isBuyer: (state) => state.role === 'buyer' || state.role === '',
    currentUser: (state) => state.userInfo
  },

  actions: {
    // 登录
    async login(credentials) {
      try {
        const response = await authAPI.login(credentials)

        if (response.success) {
          this.token = response.token
          this.userInfo = response.user
          this.role = response.user.role

          localStorage.setItem('token', response.token)
          localStorage.setItem('userInfo', JSON.stringify(response.user))
          localStorage.setItem('userRole', response.user.role)

          return { success: true, user: response.user }
        } else {
          throw new Error(response.message || '登录失败')
        }
      } catch (error) {
        throw new Error(error.message || '用户名或密码错误')
      }
    },

    // 注册
    async register(userData) {
      try {
        const response = await authAPI.register(userData)

        if (response.success) {
          this.token = response.token
          this.userInfo = response.user
          this.role = response.user.role

          localStorage.setItem('token', response.token)
          localStorage.setItem('userInfo', JSON.stringify(response.user))
          localStorage.setItem('userRole', response.user.role)

          return { success: true, user: response.user }
        } else {
          throw new Error(response.message || '注册失败')
        }
      } catch (error) {
        throw new Error(error.message || '注册失败')
      }
    },

    // 登出
    logout() {
      this.token = ''
      this.userInfo = {}
      this.role = ''

      localStorage.removeItem('token')
      localStorage.removeItem('userInfo')
      localStorage.removeItem('userRole')
    }
  }
})

