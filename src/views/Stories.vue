<template>
  <div class="stories-page">
    <!-- 顶部导航 -->
    <el-header class="header">
      <div class="container">
        <div class="logo" @click="$router.push('/')">
          <el-icon><Grape /></el-icon>
          <span>助农商城</span>
        </div>
        
        <el-menu mode="horizontal" :default-active="'3'" class="nav-menu">
          <el-menu-item index="1" @click="$router.push('/')">首页</el-menu-item>
          <el-menu-item index="2" @click="$router.push('/products')">商品分类</el-menu-item>
          <el-menu-item index="3">助农故事</el-menu-item>
        </el-menu>
        
        <div class="header-actions">
          <el-button icon="ShoppingCart" circle @click="$router.push('/cart')" />
          <el-button icon="User" circle @click="handleUserClick" />
        </div>
      </div>
    </el-header>

    <!-- 页面标题 -->
    <div class="page-header">
      <div class="container">
        <h1>助农故事</h1>
        <p>记录乡村振兴的每一个精彩瞬间</p>
      </div>
    </div>

    <!-- 分类筛选 -->
    <div class="category-filter">
      <div class="container">
        <el-radio-group v-model="selectedCategory" @change="handleCategoryChange">
          <el-radio-button 
            v-for="category in categories" 
            :key="category" 
            :label="category"
          >
            {{ category }}
          </el-radio-button>
        </el-radio-group>
      </div>
    </div>

    <!-- 故事列表 -->
    <div class="stories-content">
      <div class="container">
        <div class="story-list">
          <div 
            v-for="story in filteredStories" 
            :key="story.id" 
            class="story-item"
            @click="goToStoryDetail(story.id)"
          >
            <div class="story-image">
              <img :src="story.image" :alt="story.title" />
              <div class="story-category">{{ story.category }}</div>
            </div>
            <div class="story-info">
              <h3>{{ story.title }}</h3>
              <p class="story-summary">{{ story.summary }}</p>
              <div class="story-meta">
                <span><el-icon><View /></el-icon> {{ story.views }}</span>
                <span><el-icon><Star /></el-icon> {{ story.likes }}</span>
                <span><el-icon><Calendar /></el-icon> {{ story.publishDate }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 页脚 -->
    <el-footer class="footer">
      <div class="container">
        <p>© 2025 助农商城 - 电商赋能乡村振兴</p>
        <p>广西博白县江宁镇四联村</p>
      </div>
    </el-footer>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useStoriesStore } from '../stores/stories'
import { useUserStore } from '../stores/user'
import { Grape, ShoppingCart, User, View, Star, Calendar } from '@element-plus/icons-vue'

const router = useRouter()
const storiesStore = useStoriesStore()
const userStore = useUserStore()

const selectedCategory = ref('全部')

const categories = computed(() => storiesStore.getAllCategories)
const filteredStories = computed(() => storiesStore.getStoriesByCategory(selectedCategory.value))

const handleCategoryChange = () => {
  // 分类切换逻辑
}

const goToStoryDetail = (id) => {
  router.push(`/story/${id}`)
}

const handleUserClick = () => {
  if (userStore.isLoggedIn) {
    const role = userStore.user.role
    if (role === 'admin') {
      router.push('/admin')
    } else if (role === 'farmer') {
      router.push('/farmer')
    } else {
      router.push('/cart')
    }
  } else {
    router.push('/login')
  }
}
</script>

<style scoped>
.stories-page {
  min-height: 100vh;
  background: #f5f5f5;
}

/* 顶部导航 */
.header {
  background: white;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  padding: 0;
  height: 60px;
  line-height: 60px;
}

.header .container {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 20px;
}

.logo {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 20px;
  font-weight: bold;
  color: #67c23a;
  cursor: pointer;
}

.nav-menu {
  flex: 1;
  border: none;
  margin: 0 40px;
}

.header-actions {
  display: flex;
  gap: 10px;
}

/* 页面标题 */
.page-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 60px 0;
  text-align: center;
}

.page-header h1 {
  font-size: 36px;
  margin: 0 0 10px 0;
}

.page-header p {
  font-size: 16px;
  opacity: 0.9;
  margin: 0;
}

/* 分类筛选 */
.category-filter {
  background: white;
  padding: 20px 0;
  box-shadow: 0 2px 4px rgba(0,0,0,0.05);
}

.category-filter .container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
  display: flex;
  justify-content: center;
}

/* 故事列表 */
.stories-content {
  padding: 40px 0;
}

.stories-content .container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

.story-list {
  display: grid;
  gap: 30px;
}

.story-item {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  display: flex;
  cursor: pointer;
  transition: all 0.3s;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.story-item:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 20px rgba(0,0,0,0.15);
}

.story-image {
  width: 400px;
  height: 280px;
  position: relative;
  overflow: hidden;
  flex-shrink: 0;
}

.story-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s;
}

.story-item:hover .story-image img {
  transform: scale(1.1);
}

.story-category {
  position: absolute;
  top: 15px;
  left: 15px;
  background: rgba(103, 194, 58, 0.9);
  color: white;
  padding: 5px 15px;
  border-radius: 20px;
  font-size: 14px;
}

.story-info {
  flex: 1;
  padding: 30px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.story-info h3 {
  font-size: 24px;
  margin: 0 0 15px 0;
  color: #333;
}

.story-summary {
  color: #666;
  line-height: 1.8;
  margin: 0 0 20px 0;
  flex: 1;
}

.story-meta {
  display: flex;
  gap: 20px;
  color: #999;
  font-size: 14px;
}

.story-meta span {
  display: flex;
  align-items: center;
  gap: 5px;
}

/* 页脚 */
.footer {
  background: #2c3e50;
  color: white;
  text-align: center;
  padding: 30px 0;
  margin-top: 40px;
}

.footer p {
  margin: 5px 0;
}

/* 响应式 */
@media (max-width: 768px) {
  .story-item {
    flex-direction: column;
  }
  
  .story-image {
    width: 100%;
    height: 200px;
  }
  
  .story-info {
    padding: 20px;
  }
  
  .story-info h3 {
    font-size: 20px;
  }
}
</style>

