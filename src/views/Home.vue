<template>
  <div class="home">
    <!-- 导航栏 -->
    <el-header class="header">
      <div class="header-content">
        <div class="logo">
          <el-icon :size="32" color="#67C23A"><Grape /></el-icon>
          <span>助农商城</span>
        </div>
        
        <el-menu mode="horizontal" :default-active="activeMenu" class="nav-menu">
          <el-menu-item index="1" @click="$router.push('/')">首页</el-menu-item>
          <el-menu-item index="2" @click="$router.push('/products')">商品分类</el-menu-item>
          <el-menu-item index="3" @click="$router.push('/stories')">助农故事</el-menu-item>
        </el-menu>
        
        <div class="header-actions">
          <el-input
            v-model="searchKeyword"
            placeholder="搜索农产品"
            class="search-input"
            @keyup.enter="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
          
          <el-badge :value="cartStore.totalItems" :hidden="cartStore.totalItems === 0">
            <el-button :icon="ShoppingCart" circle @click="$router.push('/cart')" />
          </el-badge>
          
          <el-dropdown v-if="userStore.isLoggedIn">
            <el-button circle>
              <el-icon><User /></el-icon>
            </el-button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item>{{ userStore.userInfo.name }}</el-dropdown-item>
                <el-dropdown-item divided v-if="userStore.isFarmer" @click="$router.push('/farmer')">
                  农户中心
                </el-dropdown-item>
                <el-dropdown-item v-if="userStore.isAdmin" @click="$router.push('/admin')">
                  管理后台
                </el-dropdown-item>
                <el-dropdown-item divided @click="handleLogout">退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
          
          <el-button v-else type="primary" @click="$router.push('/login')">登录</el-button>
        </div>
      </div>
    </el-header>

    <!-- 轮播图 -->
    <el-carousel height="400px" class="banner">
      <el-carousel-item v-for="(banner, index) in banners" :key="index">
        <div class="banner-item" :style="{ backgroundImage: `url(${banner.image})` }">
          <div class="banner-content">
            <h2>{{ banner.title }}</h2>
            <p>{{ banner.subtitle }}</p>
            <el-button type="primary" size="large">立即选购</el-button>
          </div>
        </div>
      </el-carousel-item>
    </el-carousel>

    <!-- 特色服务 -->
    <div class="features">
      <div class="container">
        <div class="feature-item">
          <el-icon :size="40" color="#67C23A"><Van /></el-icon>
          <h3>产地直发</h3>
          <p>新鲜直达</p>
        </div>
        <div class="feature-item">
          <el-icon :size="40" color="#67C23A"><CircleCheck /></el-icon>
          <h3>品质保证</h3>
          <p>严格把关</p>
        </div>
        <div class="feature-item">
          <el-icon :size="40" color="#67C23A"><Headset /></el-icon>
          <h3>贴心服务</h3>
          <p>全程跟踪</p>
        </div>
        <div class="feature-item">
          <el-icon :size="40" color="#67C23A"><TrophyBase /></el-icon>
          <h3>助农公益</h3>
          <p>乡村振兴</p>
        </div>
      </div>
    </div>

    <!-- 商品分类 -->
    <div class="categories">
      <div class="container">
        <h2 class="section-title">商品分类</h2>
        <div class="category-grid">
          <div
            v-for="category in productsStore.categories"
            :key="category.id"
            class="category-card"
            @click="handleCategoryClick(category.name)"
          >
            <el-icon :size="48"><component :is="category.icon" /></el-icon>
            <h3>{{ category.name }}</h3>
          </div>
        </div>
      </div>
    </div>

    <!-- 热门商品 -->
    <div class="hot-products">
      <div class="container">
        <h2 class="section-title">热门商品</h2>
        <div class="product-grid">
          <div
            v-for="product in productsStore.hotProducts"
            :key="product.id"
            class="product-card"
            @click="$router.push(`/product/${product.id}`)"
          >
            <div class="product-image">
              <img :src="product.image" :alt="product.name" />
              <div class="product-badge">热销</div>
            </div>
            <div class="product-info">
              <h3>{{ product.name }}</h3>
              <p class="product-origin">{{ product.origin }}</p>
              <div class="product-footer">
                <div class="price">
                  <span class="current-price">￥{{ product.price }}<span class="unit">元</span></span>
                  <span class="original-price">￥{{ product.originalPrice }}<span class="unit">元</span></span>
                </div>
                <el-button type="primary" size="small" :icon="ShoppingCart" @click.stop="addToCart(product)">
                  加入购物车
                </el-button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 助农故事 -->
    <div class="stories">
      <div class="container">
        <h2 class="section-title">助农故事</h2>
        <div class="story-grid">
          <div class="story-card" @click="$router.push('/story/1')">
            <img src="https://images.unsplash.com/photo-1464226184884-fa280b87c399?w=600" alt="农民故事" />
            <div class="story-content">
              <h3>四联村的多元致富路径</h3>
              <p>通过电商平台，四联村的农产品走向全国，村民收入显著提高...</p>
            </div>
          </div>
          <div class="story-card" @click="$router.push('/story/2')">
            <img src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=600" alt="农产品" />
            <div class="story-content">
              <h3>富硒农产品的秘密</h3>
              <p>博白县独特的土壤环境，孕育出营养丰富的富硒农产品...</p>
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
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { ShoppingCart, Search, User, Grape, Van, CircleCheck, Headset, TrophyBase, Grid, Food, Orange, Star, Brush } from '@element-plus/icons-vue'
import { useUserStore } from '../stores/user'
import { useCartStore } from '../stores/cart'
import { useProductsStore } from '../stores/products'
import { useFarmersStore } from '../stores/farmers'

const router = useRouter()
const userStore = useUserStore()
const cartStore = useCartStore()
const productsStore = useProductsStore()
const farmersStore = useFarmersStore()

const activeMenu = ref('1')
const searchKeyword = ref('')

// 页面加载时获取数据
onMounted(async () => {
  await productsStore.fetchCategories()
  await productsStore.fetchProducts()
  await farmersStore.fetchFarmers()
  if (userStore.isLoggedIn) {
    await cartStore.fetchCart()
  }
})

const banners = ref([
  {
    image: 'https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=1200',
    title: '广西博白县江宁镇四联村特色农产品',
    subtitle: '南亚热带气候 · 富硒土壤 · 新鲜直达'
  },
  {
    image: 'https://images.unsplash.com/photo-1464226184884-fa280b87c399?w=1200',
    title: '全国富硒示范基地',
    subtitle: '富硒土壤占耕地45.54% · 认证28个富硒产品'
  },
  {
    image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=1200',
    title: '中国编织工艺品之都',
    subtitle: '芒编手工艺品 · 广西核心出口基地'
  },
  {
    image: 'https://images.unsplash.com/photo-1560493676-04071c5f467b?w=1200',
    title: '华南四大珍果 · 地理标志产品',
    subtitle: '博白桂圆 · 那林鱼 · 中华捻子酒'
  }
])

const handleSearch = () => {
  if (searchKeyword.value.trim()) {
    router.push({ path: '/products', query: { keyword: searchKeyword.value } })
  }
}

const handleCategoryClick = (category) => {
  router.push({ path: '/products', query: { category } })
}

const addToCart = (product) => {
  cartStore.addToCart(product)
  ElMessage.success('已添加到购物车')
}

const handleLogout = () => {
  userStore.logout()
  ElMessage.success('已退出登录')
  router.push('/')
}
</script>

<style scoped>
.home {
  min-height: 100vh;
  background-color: #f5f5f5;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

/* 头部 */
.header {
  background: #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  position: sticky;
  top: 0;
  z-index: 1000;
  height: 64px;
  padding: 0;
}

.header-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.logo {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 24px;
  font-weight: bold;
  color: #67C23A;
  cursor: pointer;
}

.nav-menu {
  flex: 1;
  margin: 0 40px;
  border-bottom: none;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 15px;
}

.search-input {
  width: 250px;
}

/* 轮播图 */
.banner {
  margin-bottom: 40px;
}

.banner-item {
  width: 100%;
  height: 100%;
  background-size: cover;
  background-position: center;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.banner-item::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.3);
}

.banner-content {
  position: relative;
  z-index: 1;
  text-align: center;
  color: #fff;
}

.banner-content h2 {
  font-size: 48px;
  margin-bottom: 20px;
}

.banner-content p {
  font-size: 24px;
  margin-bottom: 30px;
}

/* 特色服务 */
.features {
  background: #fff;
  padding: 40px 0;
  margin-bottom: 40px;
}

.features .container {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 30px;
}

.feature-item {
  text-align: center;
}

.feature-item h3 {
  margin: 15px 0 5px;
  font-size: 18px;
}

.feature-item p {
  color: #999;
  font-size: 14px;
}

/* 分类 */
.categories {
  margin-bottom: 40px;
}

.section-title {
  text-align: center;
  font-size: 32px;
  margin-bottom: 30px;
  color: #333;
}

.category-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
}

.category-card {
  background: #fff;
  padding: 40px;
  border-radius: 8px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s;
}

.category-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.category-card h3 {
  margin-top: 15px;
  font-size: 18px;
}

/* 商品网格 */
.hot-products {
  margin-bottom: 40px;
}

.product-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}

.product-card {
  background: #fff;
  border-radius: 8px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s;
}

.product-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.product-image {
  position: relative;
  width: 100%;
  height: 250px;
  overflow: hidden;
}

.product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s;
}

.product-card:hover .product-image img {
  transform: scale(1.1);
}

.product-badge {
  position: absolute;
  top: 10px;
  left: 10px;
  background: #F56C6C;
  color: #fff;
  padding: 5px 10px;
  border-radius: 4px;
  font-size: 12px;
}

.product-info {
  padding: 20px;
}

.product-info h3 {
  font-size: 18px;
  margin-bottom: 10px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.product-origin {
  color: #999;
  font-size: 14px;
  margin-bottom: 15px;
}

.product-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.price {
  display: flex;
  align-items: baseline;
  gap: 10px;
}

.current-price {
  color: #F56C6C;
  font-size: 24px;
  font-weight: bold;
}

.current-price::after {
  content: '';
}

.current-price .unit {
  font-size: 14px;
  margin-left: 2px;
}

.original-price {
  color: #999;
  font-size: 14px;
  text-decoration: line-through;
}

.original-price::after {
  content: '';
}

.original-price .unit {
  font-size: 12px;
}

/* 助农故事 */
.stories {
  margin-bottom: 40px;
}

.story-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
}

.story-card {
  background: #fff;
  border-radius: 8px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s;
}

.story-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.story-card img {
  width: 100%;
  height: 200px;
  object-fit: cover;
}

.story-content {
  padding: 20px;
}

.story-content h3 {
  font-size: 20px;
  margin-bottom: 10px;
}

.story-content p {
  color: #666;
  line-height: 1.6;
}

/* 页脚 */
.footer {
  background: #333;
  color: #fff;
  text-align: center;
  padding: 30px 0;
  margin-top: 40px;
}

.footer p {
  margin: 5px 0;
}

/* 响应式 */
@media (max-width: 768px) {
  .category-grid,
  .product-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .features .container {
    grid-template-columns: repeat(2, 1fr);
  }

  .story-grid {
    grid-template-columns: 1fr;
  }
}
</style>

