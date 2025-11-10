<template>
  <div class="login-page">
    <div class="login-container">
      <div class="login-header">
        <el-icon :size="48" color="#67C23A"><Grape /></el-icon>
        <h1>助农商城</h1>
        <p>电商赋能乡村振兴</p>
      </div>
      
      <el-card class="login-card">
        <template #header>
          <div class="card-header">
            <span>用户登录</span>
          </div>
        </template>
        
        <el-form :model="loginForm" :rules="rules" ref="loginFormRef" label-width="0">
          <el-form-item prop="username">
            <el-input
              v-model="loginForm.username"
              placeholder="请输入用户名"
              size="large"
              :prefix-icon="User"
            />
          </el-form-item>
          
          <el-form-item prop="password">
            <el-input
              v-model="loginForm.password"
              type="password"
              placeholder="请输入密码"
              size="large"
              :prefix-icon="Lock"
              show-password
              @keyup.enter="handleLogin"
            />
          </el-form-item>
          
          <el-form-item>
            <el-checkbox v-model="loginForm.remember">记住我</el-checkbox>
          </el-form-item>
          
          <el-form-item>
            <el-button type="primary" size="large" style="width: 100%" :loading="loading" @click="handleLogin">
              登录
            </el-button>
          </el-form-item>
        </el-form>
        
        <div class="login-footer">
          <el-link type="primary" @click="$router.push('/register')">还没有账号？立即注册</el-link>
        </div>
        
        <el-divider>快速登录</el-divider>
        
        <div class="quick-login">
          <el-button @click="quickLogin('buyer')">买家登录</el-button>
          <el-button @click="quickLogin('farmer')">农户登录</el-button>
          <el-button @click="quickLogin('admin')">管理员登录</el-button>
        </div>
        
        <el-alert
          title="测试账号"
          type="info"
          :closable="false"
          style="margin-top: 20px"
        >
          <p><strong>通用账号：</strong></p>
          <p>买家: buyer / 123456</p>
          <p>农户: farmer / 123456</p>
          <p>管理员: admin / 123456</p>
          <el-divider style="margin: 10px 0" />
          <p><strong>农户专属账号（用户名/密码都是123456）：</strong></p>
          <p>李建国、陈秀梅、黄志强、张丽华、王德福、何江涛</p>
        </el-alert>
      </el-card>
      
      <div class="back-home">
        <el-button text @click="$router.push('/')">
          <el-icon><ArrowLeft /></el-icon>
          返回首页
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { User, Lock, Grape, ArrowLeft } from '@element-plus/icons-vue'
import { useUserStore } from '../stores/user'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const loginFormRef = ref(null)
const loading = ref(false)

const loginForm = reactive({
  username: '',
  password: '',
  remember: false
})

const rules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能少于6位', trigger: 'blur' }
  ]
}

const handleLogin = async () => {
  if (!loginFormRef.value) return
  
  await loginFormRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true
      try {
        await userStore.login({
          username: loginForm.username,
          password: loginForm.password
        })
        
        ElMessage.success('登录成功')
        
        // 根据角色跳转
        const redirect = route.query.redirect || '/'
        if (userStore.isFarmer) {
          router.push('/farmer')
        } else if (userStore.isAdmin) {
          router.push('/admin')
        } else {
          router.push(redirect)
        }
      } catch (error) {
        ElMessage.error(error.message || '登录失败')
      } finally {
        loading.value = false
      }
    }
  })
}

const quickLogin = async (role) => {
  loginForm.username = role
  loginForm.password = '123456'
  await handleLogin()
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.login-container {
  width: 100%;
  max-width: 450px;
}

.login-header {
  text-align: center;
  color: #fff;
  margin-bottom: 30px;
}

.login-header h1 {
  font-size: 36px;
  margin: 15px 0 10px;
}

.login-header p {
  font-size: 16px;
  opacity: 0.9;
}

.login-card {
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
}

.card-header {
  text-align: center;
  font-size: 20px;
  font-weight: bold;
}

.login-footer {
  text-align: center;
  margin-top: 20px;
}

.quick-login {
  display: flex;
  gap: 10px;
  justify-content: center;
}

.back-home {
  text-align: center;
  margin-top: 20px;
}

.back-home .el-button {
  color: #fff;
  font-size: 16px;
}
</style>

