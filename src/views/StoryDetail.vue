<template>
  <div class="story-detail-page">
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
          <el-menu-item index="3" @click="$router.push('/stories')">助农故事</el-menu-item>
        </el-menu>
        
        <div class="header-actions">
          <el-button icon="ShoppingCart" circle @click="$router.push('/cart')" />
          <el-button icon="User" circle @click="handleUserClick" />
        </div>
      </div>
    </el-header>

    <!-- 故事详情 -->
    <div class="story-detail" v-if="story">
      <div class="container">
        <!-- 返回按钮 -->
        <div class="back-button">
          <el-button @click="$router.back()" icon="ArrowLeft">返回</el-button>
        </div>

        <!-- 故事头部 -->
        <div class="story-header">
          <div class="story-category-tag">{{ story.category }}</div>
          <h1>{{ story.title }}</h1>
          <div class="story-meta">
            <span><el-icon><User /></el-icon> {{ story.author }}</span>
            <span><el-icon><Calendar /></el-icon> {{ story.publishDate }}</span>
            <span><el-icon><View /></el-icon> {{ story.views }} 次浏览</span>
            <span><el-icon><Star /></el-icon> {{ story.likes }} 人点赞</span>
          </div>
        </div>

        <!-- 故事封面 -->
        <div class="story-cover">
          <img :src="story.image" :alt="story.title" />
        </div>

        <!-- 故事内容 -->
        <div class="story-content" v-html="story.content"></div>

        <!-- 互动按钮 -->
        <div class="story-actions">
          <el-button type="primary" @click="handleLike" :icon="Star">
            点赞 ({{ story.likes }})
          </el-button>
          <el-button @click="handleShare" :icon="Share">分享</el-button>
        </div>

        <!-- 相关故事 -->
        <div class="related-stories" v-if="relatedStories.length > 0">
          <h3>相关故事</h3>
          <div class="related-list">
            <div 
              v-for="relatedStory in relatedStories" 
              :key="relatedStory.id"
              class="related-item"
              @click="goToStory(relatedStory.id)"
            >
              <img :src="relatedStory.image" :alt="relatedStory.title" />
              <div class="related-info">
                <h4>{{ relatedStory.title }}</h4>
                <p>{{ relatedStory.summary }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 故事不存在 -->
    <div class="story-not-found" v-else>
      <div class="container">
        <el-empty description="故事不存在">
          <el-button type="primary" @click="$router.push('/stories')">返回故事列表</el-button>
        </el-empty>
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
import { useRoute, useRouter } from 'vue-router'
import { useStoriesStore } from '../stores/stories'
import { useUserStore } from '../stores/user'
import { ElMessage } from 'element-plus'
import { Grape, ShoppingCart, User, Calendar, View, Star, Share, ArrowLeft } from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()
const storiesStore = useStoriesStore()
const userStore = useUserStore()

const storyId = computed(() => parseInt(route.params.id))
const story = computed(() => storiesStore.getStoryById(storyId.value))

// 相关故事（同分类的其他故事）
const relatedStories = computed(() => {
  if (!story.value) return []
  return storiesStore.getStoriesByCategory(story.value.category)
    .filter(s => s.id !== story.value.id)
    .slice(0, 3)
})

onMounted(() => {
  if (story.value) {
    // 增加浏览量
    storiesStore.incrementViews(storyId.value)
  }
})

const handleLike = () => {
  storiesStore.toggleLike(storyId.value)
  ElMessage.success('感谢您的点赞！')
}

const handleShare = () => {
  // 复制链接到剪贴板
  const url = window.location.href
  navigator.clipboard.writeText(url).then(() => {
    ElMessage.success('链接已复制到剪贴板')
  }).catch(() => {
    ElMessage.error('复制失败，请手动复制链接')
  })
}

const goToStory = (id) => {
  router.push(`/story/${id}`)
  // 滚动到顶部
  window.scrollTo({ top: 0, behavior: 'smooth' })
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
.story-detail-page {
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

/* 故事详情 */
.story-detail {
  padding: 40px 0;
}

.story-detail .container {
  max-width: 900px;
  margin: 0 auto;
  padding: 0 20px;
}

.back-button {
  margin-bottom: 20px;
}

.story-header {
  background: white;
  padding: 40px;
  border-radius: 12px;
  margin-bottom: 30px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.story-category-tag {
  display: inline-block;
  background: #67c23a;
  color: white;
  padding: 5px 15px;
  border-radius: 20px;
  font-size: 14px;
  margin-bottom: 15px;
}

.story-header h1 {
  font-size: 32px;
  margin: 0 0 20px 0;
  color: #333;
  line-height: 1.4;
}

.story-meta {
  display: flex;
  gap: 20px;
  color: #999;
  font-size: 14px;
  flex-wrap: wrap;
}

.story-meta span {
  display: flex;
  align-items: center;
  gap: 5px;
}

.story-cover {
  margin-bottom: 30px;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.story-cover img {
  width: 100%;
  height: auto;
  display: block;
}

.story-content {
  background: white;
  padding: 40px;
  border-radius: 12px;
  margin-bottom: 30px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  line-height: 1.8;
  color: #333;
}

.story-content :deep(h2) {
  font-size: 28px;
  margin: 30px 0 20px 0;
  color: #333;
  border-left: 4px solid #67c23a;
  padding-left: 15px;
}

.story-content :deep(h3) {
  font-size: 22px;
  margin: 25px 0 15px 0;
  color: #444;
}

.story-content :deep(h4) {
  font-size: 18px;
  margin: 20px 0 10px 0;
  color: #555;
}

.story-content :deep(p) {
  margin: 15px 0;
  text-align: justify;
}

.story-content :deep(ul), .story-content :deep(ol) {
  margin: 15px 0;
  padding-left: 30px;
}

.story-content :deep(li) {
  margin: 10px 0;
}

.story-content :deep(strong) {
  color: #67c23a;
  font-weight: 600;
}

.story-actions {
  display: flex;
  gap: 15px;
  justify-content: center;
  margin-bottom: 40px;
}

/* 相关故事 */
.related-stories {
  background: white;
  padding: 30px;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.related-stories h3 {
  font-size: 24px;
  margin: 0 0 20px 0;
  color: #333;
}

.related-list {
  display: grid;
  gap: 20px;
}

.related-item {
  display: flex;
  gap: 15px;
  cursor: pointer;
  padding: 15px;
  border-radius: 8px;
  transition: all 0.3s;
}

.related-item:hover {
  background: #f5f5f5;
}

.related-item img {
  width: 150px;
  height: 100px;
  object-fit: cover;
  border-radius: 8px;
  flex-shrink: 0;
}

.related-info {
  flex: 1;
}

.related-info h4 {
  font-size: 16px;
  margin: 0 0 8px 0;
  color: #333;
}

.related-info p {
  font-size: 14px;
  color: #666;
  margin: 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* 故事不存在 */
.story-not-found {
  padding: 100px 0;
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
</style>

