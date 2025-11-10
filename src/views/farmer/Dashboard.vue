<template>
  <el-container class="farmer-dashboard">
    <el-aside width="200px">
      <div class="logo">
        <el-icon :size="32" color="#67C23A"><Grape /></el-icon>
        <span>农户中心</span>
      </div>
      <el-menu :default-active="$route.path" router>
        <el-menu-item index="/farmer/products">
          <el-icon><Goods /></el-icon>
          <span>我的商品</span>
        </el-menu-item>
        <el-menu-item index="/farmer/products/add">
          <el-icon><Plus /></el-icon>
          <span>发布商品</span>
        </el-menu-item>
        <el-menu-item index="/farmer/orders">
          <el-icon><Document /></el-icon>
          <span>订单管理</span>
        </el-menu-item>
      </el-menu>
    </el-aside>

    <el-container>
      <el-header>
        <div class="header-content">
          <span>欢迎，{{ userStore.userInfo.name }}</span>
          <div>
            <el-button @click="$router.push('/')">返回首页</el-button>
            <el-button @click="handleLogout">退出登录</el-button>
          </div>
        </div>
      </el-header>

      <el-main>
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Grape, Goods, Plus, Document } from '@element-plus/icons-vue'
import { useUserStore } from '../../stores/user'

const router = useRouter()
const userStore = useUserStore()

const handleLogout = () => {
  userStore.logout()
  ElMessage.success('已退出登录')
  router.push('/')
}
</script>

<style scoped>
.farmer-dashboard {
  min-height: 100vh;
}

.el-aside {
  background-color: #304156;
  color: #fff;
}

.logo {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 20px;
  font-size: 18px;
  font-weight: bold;
  color: #fff;
}

.el-header {
  background-color: #fff;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
}

.header-content {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.el-main {
  background-color: #f0f2f5;
}
</style>

