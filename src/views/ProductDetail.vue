<template>
  <div class="product-detail-page" v-if="product">
    <el-page-header @back="$router.back()" title="返回">
      <template #content>
        <span class="page-title">商品详情</span>
      </template>
    </el-page-header>

    <div class="container">
      <el-card>
        <div class="product-detail">
          <div class="product-images">
            <img :src="currentImage" :alt="product.name" class="main-image" />
            <div class="thumbnail-list">
              <img
                v-for="(img, index) in product.images"
                :key="index"
                :src="img"
                :class="{ active: currentImage === img }"
                @click="currentImage = img"
              />
            </div>
          </div>

          <div class="product-main-info">
            <h1>{{ product.name }}</h1>
            <p class="product-desc">{{ product.description }}</p>
            
            <div class="product-price">
              <div class="price-row">
                <span class="label">单价：</span>
                <span class="current-price">￥{{ currentPrice }}<span class="unit">元</span></span>
                <span class="original-price">￥{{ currentOriginalPrice }}<span class="unit">元</span></span>
              </div>
            </div>

            <div class="product-meta">
              <div class="meta-item">
                <span class="label">产地：</span>
                <span>{{ product.origin }}</span>
              </div>
              <div class="meta-item">
                <span class="label">库存：</span>
                <span>{{ product.stock }}</span>
              </div>
              <div class="meta-item">
                <span class="label">销量：</span>
                <span>{{ product.sales }}</span>
              </div>
            </div>

            <!-- 农户信息 -->
            <div class="farmer-info" v-if="farmer">
              <el-divider content-position="left">
                <span style="font-size: 14px; color: #67C23A;">
                  <el-icon><User /></el-icon> 农户信息
                </span>
              </el-divider>
              <div class="farmer-card">
                <div class="farmer-avatar">
                  <el-avatar :size="60" :src="farmer.avatar">{{ farmer.name.charAt(0) }}</el-avatar>
                </div>
                <div class="farmer-details">
                  <div class="farmer-name">{{ farmer.name }}</div>
                  <div class="farmer-address">
                    <el-icon><Location /></el-icon> {{ farmer.address }}
                  </div>
                  <div class="farmer-desc">{{ farmer.description }}</div>
                  <div class="farmer-stats">
                    <el-tag size="small" type="success">评分: {{ farmer.rating }}</el-tag>
                    <el-tag size="small" type="warning">销量: {{ farmer.totalSales }}</el-tag>
                    <el-tag v-for="cert in farmer.certifications" :key="cert" size="small">{{ cert }}</el-tag>
                  </div>
                </div>
              </div>
            </div>

            <el-divider />

            <div class="product-spec">
              <span class="label">规格：</span>
              <el-radio-group v-model="selectedSpec">
                <el-radio-button v-for="spec in product.specs" :key="spec" :label="spec" />
              </el-radio-group>
            </div>

            <div class="product-quantity">
              <span class="label">数量：</span>
              <el-input-number v-model="quantity" :min="1" :max="product.stock" />
            </div>

            <div class="product-total">
              <span class="label">总价：</span>
              <span class="total-price">￥{{ totalPrice }}<span class="unit">元</span></span>
            </div>

            <div class="product-actions">
              <el-button type="primary" size="large" :icon="ShoppingCart" @click="handleAddToCart">
                加入购物车
              </el-button>
              <el-button type="danger" size="large" plain @click="handleBuyNow">
                立即购买
              </el-button>
            </div>

            <!-- 服务保障 -->
            <div class="service-tags">
              <el-tag type="success"><el-icon><CircleCheck /></el-icon> 产地直发</el-tag>
              <el-tag type="success"><el-icon><CircleCheck /></el-icon> 品质保证</el-tag>
              <el-tag type="success"><el-icon><CircleCheck /></el-icon> 7天退换</el-tag>
            </div>
          </div>
        </div>
      </el-card>

      <!-- 商品详情和评价 -->
      <el-card class="detail-tabs">
        <el-tabs v-model="activeTab">
          <el-tab-pane label="商品详情" name="detail">
            <div class="detail-content">
              <h3>产品介绍</h3>
              <p>{{ product.description }}</p>

              <h3>产地信息</h3>
              <p>{{ product.origin }}</p>

              <h3>营养价值</h3>
              <p>{{ product.nutritionValue || '本产品富含多种营养元素，特别是硒元素含量丰富，对人体健康有益。' }}</p>

              <h3>食用方法</h3>
              <p>{{ product.usageMethod || '可清炒、凉拌、做汤等多种烹饪方式。' }}</p>

              <h3>储存方式</h3>
              <p>{{ product.storageMethod || '请存放在阴凉干燥处，避免阳光直射。' }}</p>
            </div>
          </el-tab-pane>

          <el-tab-pane label="用户评价" name="reviews">
            <div class="reviews-content">
              <div class="review-summary">
                <div class="rating-score">
                  <div class="score">{{ product.rating }}</div>
                  <el-rate v-model="product.rating" disabled />
                  <div class="count">{{ mockReviews.length }} 条评价</div>
                </div>
              </div>

              <el-divider />

              <div class="review-list">
                <div v-for="review in mockReviews" :key="review.id" class="review-item">
                  <div class="review-header">
                    <div class="user-info">
                      <el-avatar :size="40">{{ review.userName.charAt(0) }}</el-avatar>
                      <span class="user-name">{{ review.userName }}</span>
                    </div>
                    <el-rate v-model="review.rating" disabled size="small" />
                  </div>
                  <div class="review-content">{{ review.content }}</div>
                  <div class="review-time">{{ formatDate(review.createdAt) }}</div>
                </div>
              </div>
            </div>
          </el-tab-pane>
        </el-tabs>
      </el-card>
    </div>
  </div>
  <el-empty v-else description="商品不存在" />
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { ShoppingCart, CircleCheck, User, Location } from '@element-plus/icons-vue'
import { useProductsStore } from '../stores/products'
import { useCartStore } from '../stores/cart'
import { useUserStore } from '../stores/user'
import { useFarmersStore } from '../stores/farmers'

const route = useRoute()
const router = useRouter()
const productsStore = useProductsStore()
const cartStore = useCartStore()
const userStore = useUserStore()
const farmersStore = useFarmersStore()

const product = computed(() => productsStore.getProductById(route.params.id))
const farmer = computed(() => {
  if (!product.value) return null
  // 支持 farmerId 和 farmer_id 两种字段名
  const farmerId = product.value.farmerId || product.value.farmer_id
  if (!farmerId) return null
  return farmersStore.getFarmerById(farmerId)
})
const currentImage = ref('')
const selectedSpec = ref('')
const quantity = ref(1)
const activeTab = ref('detail')

// 根据选择的规格计算当前价格
const currentPrice = computed(() => {
  if (!product.value) return 0
  if (!selectedSpec.value || !product.value.specPrices) {
    return product.value.price
  }
  return product.value.specPrices[selectedSpec.value]?.price || product.value.price
})

const currentOriginalPrice = computed(() => {
  if (!product.value) return 0
  if (!selectedSpec.value || !product.value.specPrices) {
    return product.value.originalPrice
  }
  return product.value.specPrices[selectedSpec.value]?.originalPrice || product.value.originalPrice
})

// 计算总价（单价 × 数量）
const totalPrice = computed(() => {
  return (currentPrice.value * quantity.value).toFixed(2)
})

// 模拟评价数据
const mockReviews = ref([
  {
    id: 1,
    userName: '张**',
    rating: 5,
    content: '非常新鲜，口感很好，支持助农！',
    createdAt: '2025-01-15T10:00:00.000Z'
  },
  {
    id: 2,
    userName: '李**',
    rating: 5,
    content: '产品质量很好，包装也很用心，会继续购买。',
    createdAt: '2025-01-14T15:30:00.000Z'
  },
  {
    id: 3,
    userName: '王**',
    rating: 4,
    content: '味道不错，就是物流稍微慢了点，整体满意。',
    createdAt: '2025-01-13T09:20:00.000Z'
  }
])

const handleAddToCart = () => {
  if (!selectedSpec.value) {
    ElMessage.warning('请选择规格')
    return
  }

  cartStore.addToCart({
    ...product.value,
    spec: selectedSpec.value,
    quantity: quantity.value,
    price: currentPrice.value,
    originalPrice: currentOriginalPrice.value
  })

  ElMessage.success('已添加到购物车')
}

const handleBuyNow = () => {
  if (!userStore.isLoggedIn) {
    ElMessage.warning('请先登录')
    router.push('/login')
    return
  }

  handleAddToCart()
  router.push('/cart')
}

const formatDate = (dateStr) => {
  const date = new Date(dateStr)
  return date.toLocaleDateString('zh-CN')
}

onMounted(async () => {
  // 获取产品详情
  try {
    const productData = await productsStore.fetchProductById(route.params.id)
    if (productData) {
      currentImage.value = productData.images?.[0] || productData.image
      selectedSpec.value = productData.specs?.[0] || ''

      // 获取农户信息
      const farmerId = productData.farmerId || productData.farmer_id
      if (farmerId) {
        await farmersStore.fetchFarmerById(farmerId)
      }
    }
  } catch (error) {
    ElMessage.error('获取商品详情失败')
  }
})
</script>

<style scoped>
.product-detail-page {
  min-height: 100vh;
  background-color: #f5f5f5;
  padding: 20px;
}

.page-title {
  font-size: 18px;
  font-weight: bold;
}

.container {
  max-width: 1200px;
  margin: 20px auto;
}

.product-detail {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 40px;
  padding: 20px;
}

.product-images {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.main-image {
  width: 100%;
  height: 500px;
  object-fit: cover;
  border-radius: 8px;
}

.thumbnail-list {
  display: flex;
  gap: 10px;
}

.thumbnail-list img {
  width: 80px;
  height: 80px;
  object-fit: cover;
  border-radius: 4px;
  cursor: pointer;
  border: 2px solid transparent;
  transition: all 0.3s;
}

.thumbnail-list img:hover,
.thumbnail-list img.active {
  border-color: #67C23A;
}

.product-main-info h1 {
  font-size: 28px;
  margin-bottom: 15px;
}

.product-desc {
  color: #666;
  line-height: 1.6;
  margin-bottom: 20px;
}

.product-price {
  margin-bottom: 20px;
  padding: 15px;
  background: #f9f9f9;
  border-radius: 8px;
}

.price-row {
  display: flex;
  align-items: baseline;
  gap: 10px;
}

.price-row .label {
  font-size: 14px;
  color: #666;
  min-width: 50px;
}

.current-price {
  color: #F56C6C;
  font-size: 28px;
  font-weight: bold;
  margin-right: 10px;
}

.current-price .unit {
  font-size: 16px;
  margin-left: 4px;
}

.original-price {
  color: #999;
  font-size: 16px;
  text-decoration: line-through;
}

.original-price .unit {
  font-size: 12px;
  margin-left: 2px;
}

.product-meta {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 20px;
}

.meta-item {
  font-size: 14px;
}

.label {
  color: #999;
  margin-right: 10px;
}

.product-spec,
.product-quantity,
.product-total {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
}

.product-spec .label,
.product-quantity .label,
.product-total .label {
  width: 80px;
  font-size: 16px;
  color: #333;
  font-weight: 500;
}

.product-total {
  padding: 15px;
  background: #fff9f0;
  border-radius: 8px;
  border: 1px solid #ffe4cc;
}

.total-price {
  color: #F56C6C;
  font-size: 32px;
  font-weight: bold;
}

.total-price .unit {
  font-size: 18px;
  margin-left: 4px;
}

.product-actions {
  display: flex;
  gap: 15px;
  margin-top: 30px;
}

.product-actions .el-button {
  flex: 1;
}

.service-tags {
  display: flex;
  gap: 10px;
  margin-top: 20px;
}

/* 农户信息样式 */
.farmer-info {
  margin: 20px 0;
}

.farmer-card {
  display: flex;
  gap: 15px;
  padding: 15px;
  background-color: #f9fdf9;
  border-radius: 8px;
  border: 1px solid #e8f5e9;
}

.farmer-avatar {
  flex-shrink: 0;
}

.farmer-details {
  flex: 1;
}

.farmer-name {
  font-size: 16px;
  font-weight: bold;
  color: #333;
  margin-bottom: 8px;
}

.farmer-address {
  font-size: 14px;
  color: #666;
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  gap: 5px;
}

.farmer-desc {
  font-size: 13px;
  color: #888;
  line-height: 1.6;
  margin-bottom: 10px;
}

.farmer-stats {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.detail-tabs {
  margin-top: 20px;
}

.detail-content {
  padding: 20px;
}

.detail-content h3 {
  font-size: 18px;
  margin: 20px 0 10px;
  color: #333;
}

.detail-content p {
  color: #666;
  line-height: 1.8;
  margin-bottom: 15px;
}

.reviews-content {
  padding: 20px;
}

.review-summary {
  text-align: center;
  padding: 20px;
  background-color: #f5f5f5;
  border-radius: 8px;
}

.rating-score {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.rating-score .score {
  font-size: 48px;
  font-weight: bold;
  color: #F56C6C;
}

.rating-score .count {
  color: #999;
  font-size: 14px;
}

.review-list {
  margin-top: 20px;
}

.review-item {
  padding: 20px 0;
  border-bottom: 1px solid #eee;
}

.review-item:last-child {
  border-bottom: none;
}

.review-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.user-name {
  font-weight: 500;
}

.review-content {
  color: #666;
  line-height: 1.6;
  margin-bottom: 10px;
}

.review-time {
  color: #999;
  font-size: 12px;
}
</style>

