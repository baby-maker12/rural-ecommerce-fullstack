<template>
  <div class="products-page">
    <!-- 导航栏（复用Home的导航栏组件会更好，这里简化处理） -->
    <el-header class="header">
      <div class="header-content">
        <div class="logo" @click="$router.push('/')">
          <el-icon :size="32" color="#67C23A"><Grape /></el-icon>
          <span>助农商城</span>
        </div>
        <el-button @click="$router.push('/')">返回首页</el-button>
      </div>
    </el-header>

    <div class="container">
      <div class="products-container">
        <!-- 侧边栏 -->
        <aside class="sidebar">
          <el-card>
            <template #header>
              <span>商品分类</span>
            </template>
            <el-menu :default-active="selectedCategory" @select="handleCategorySelect">
              <el-menu-item
                v-for="category in productsStore.categories"
                :key="category.id"
                :index="category.name"
              >
                <el-icon><component :is="category.icon" /></el-icon>
                <span>{{ category.name }}</span>
              </el-menu-item>
            </el-menu>
          </el-card>
        </aside>

        <!-- 主内容区 -->
        <main class="main-content">
          <el-card>
            <template #header>
              <div class="products-header">
                <span>{{ selectedCategory || '全部商品' }}</span>
                <el-input
                  v-model="searchKeyword"
                  placeholder="搜索商品"
                  style="width: 300px"
                  @input="handleSearch"
                >
                  <template #prefix>
                    <el-icon><Search /></el-icon>
                  </template>
                </el-input>
              </div>
            </template>

            <div class="product-grid">
              <div
                v-for="product in filteredProducts"
                :key="product.id"
                class="product-card"
                @click="$router.push(`/product/${product.id}`)"
              >
                <div class="product-image">
                  <img :src="product.image" :alt="product.name" />
                </div>
                <div class="product-info">
                  <h3>{{ product.name }}</h3>
                  <p class="product-origin">{{ product.origin }}</p>
                  <div class="product-stats">
                    <el-rate v-model="product.rating" disabled show-score />
                    <span class="sales">已售{{ product.sales }}</span>
                  </div>
                  <div class="product-footer">
                    <div class="price">
                      <span class="current-price">￥{{ product.price }}<span class="unit">元</span></span>
                      <span class="original-price">￥{{ product.originalPrice }}<span class="unit">元</span></span>
                    </div>
                    <el-button type="primary" size="small" @click.stop="addToCart(product)">
                      加入购物车
                    </el-button>
                  </div>
                </div>
              </div>
            </div>

            <el-empty v-if="filteredProducts.length === 0" description="暂无商品" />
          </el-card>
        </main>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Grape, Search, Grid, Food, Orange, Star, Brush } from '@element-plus/icons-vue'
import { useProductsStore } from '../stores/products'
import { useCartStore } from '../stores/cart'

const route = useRoute()
const productsStore = useProductsStore()
const cartStore = useCartStore()

// 从URL参数初始化
const selectedCategory = ref(route.query.category || '')
const searchKeyword = ref(route.query.keyword || '')

const filteredProducts = computed(() => {
  let products = productsStore.products

  console.log('所有产品数量:', products.length)
  console.log('选中的分类:', selectedCategory.value)

  // 打印所有产品的分类信息
  if (products.length > 0) {
    console.log('所有产品的分类信息:')
    const categoryCounts = {}
    products.forEach(p => {
      const catName = p.category_name || '未分类'
      categoryCounts[catName] = (categoryCounts[catName] || 0) + 1
      if (p.name.includes('芒编') || p.name.includes('工艺')) {
        console.log(`特别关注: ${p.name} - category_name: "${p.category_name}"`)
      }
    })
    console.log('分类统计:', categoryCounts)
  }

  // 按分类筛选
  if (selectedCategory.value && selectedCategory.value !== '全部商品') {
    console.log(`开始筛选分类: "${selectedCategory.value}"`)
    products = products.filter(p => {
      // 使用 category_name 字段进行匹配（category 是数字ID）
      const categoryName = p.category_name
      const matches = categoryName === selectedCategory.value
      if (matches) {
        console.log(`✓ 匹配: ${p.name} - category_name: "${categoryName}"`)
      }
      return matches
    })
    console.log('筛选后的产品数量:', products.length)
  }

  // 按关键词搜索
  if (searchKeyword.value) {
    products = products.filter(p =>
      p.name.includes(searchKeyword.value) ||
      (p.description && p.description.includes(searchKeyword.value))
    )
  }

  return products
})

const handleCategorySelect = (category) => {
  selectedCategory.value = category
}

const handleSearch = () => {
  // 搜索逻辑已在computed中处理
}

const addToCart = (product) => {
  cartStore.addToCart(product)
  ElMessage.success('已添加到购物车')
}

// 监听路由变化
watch(() => route.query, (newQuery) => {
  if (newQuery.category) {
    selectedCategory.value = newQuery.category
  }
  if (newQuery.keyword) {
    searchKeyword.value = newQuery.keyword
  }
}, { immediate: true })

onMounted(async () => {
  console.log('开始加载数据...')
  // 获取产品和分类数据
  await productsStore.fetchCategories()
  console.log('分类数据加载完成:', productsStore.categories.length)
  console.log('分类列表:', productsStore.categories)

  await productsStore.fetchProducts()
  console.log('产品数据加载完成:', productsStore.products.length)
  console.log('产品列表:', productsStore.products)

  // 打印前3个产品的分类信息
  if (productsStore.products.length > 0) {
    console.log('前3个产品的分类信息:')
    productsStore.products.slice(0, 3).forEach(p => {
      console.log(`- ${p.name}: category=${p.category}, category_name=${p.category_name}`)
    })

    // 检查是否有"手工艺品"分类的产品
    const handicrafts = productsStore.products.filter(p => p.category_name === '手工艺品')
    console.log('手工艺品分类的产品数量:', handicrafts.length)
    if (handicrafts.length > 0) {
      console.log('手工艺品产品列表:', handicrafts.map(p => p.name))
    }
  }
})
</script>

<style scoped>
.products-page {
  min-height: 100vh;
  background-color: #f5f5f5;
}

.header {
  background: #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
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

.container {
  max-width: 1200px;
  margin: 20px auto;
  padding: 0 20px;
}

.products-container {
  display: grid;
  grid-template-columns: 250px 1fr;
  gap: 20px;
}

.sidebar {
  height: fit-content;
  position: sticky;
  top: 84px;
}

.products-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.product-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}

.product-card {
  background: #fff;
  border: 1px solid #eee;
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
  width: 100%;
  height: 200px;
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

.product-info {
  padding: 15px;
}

.product-info h3 {
  font-size: 16px;
  margin-bottom: 8px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.product-origin {
  color: #999;
  font-size: 12px;
  margin-bottom: 10px;
}

.product-stats {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
  font-size: 12px;
}

.sales {
  color: #999;
}

.product-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.price {
  display: flex;
  align-items: baseline;
  gap: 8px;
}

.current-price {
  color: #F56C6C;
  font-size: 20px;
  font-weight: bold;
}

.current-price::after {
  content: '';
}

.current-price .unit {
  font-size: 12px;
  margin-left: 2px;
}

.original-price {
  color: #999;
  font-size: 12px;
  text-decoration: line-through;
}

.original-price::after {
  content: '';
}

.original-price .unit {
  font-size: 10px;
}

@media (max-width: 768px) {
  .products-container {
    grid-template-columns: 1fr;
  }

  .sidebar {
    position: static;
  }

  .product-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>

