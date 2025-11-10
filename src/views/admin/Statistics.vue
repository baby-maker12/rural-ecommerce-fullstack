<template>
  <div class="statistics">
    <!-- 数据概览 -->
    <el-row :gutter="20" class="stats-cards">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-icon" style="background-color: #ecf5ff;">
            <el-icon :size="40" color="#409EFF"><ShoppingBag /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ orderStats.total }}</div>
            <div class="stat-label">总订单数</div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-icon" style="background-color: #fef0f0;">
            <el-icon :size="40" color="#F56C6C"><Money /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-value">￥{{ orderStats.totalAmount.toFixed(2) }}</div>
            <div class="stat-label">总销售额</div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-icon" style="background-color: #f0f9ff;">
            <el-icon :size="40" color="#67C23A"><Goods /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ productsStore.products.length }}</div>
            <div class="stat-label">商品总数</div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-icon" style="background-color: #fdf6ec;">
            <el-icon :size="40" color="#E6A23C"><Clock /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ orderStats.pending }}</div>
            <div class="stat-label">待处理订单</div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 订单状态统计 -->
    <el-row :gutter="20">
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>订单状态分布</span>
          </template>
          <div class="order-status-stats">
            <div class="status-item">
              <span class="label">待支付：</span>
              <el-progress :percentage="getPercentage(orderStats.pending)" />
              <span class="count">{{ orderStats.pending }} 单</span>
            </div>
            <div class="status-item">
              <span class="label">已支付：</span>
              <el-progress :percentage="getPercentage(orderStats.paid)" color="#409EFF" />
              <span class="count">{{ orderStats.paid }} 单</span>
            </div>
            <div class="status-item">
              <span class="label">已发货：</span>
              <el-progress :percentage="getPercentage(orderStats.shipped)" color="#67C23A" />
              <span class="count">{{ orderStats.shipped }} 单</span>
            </div>
            <div class="status-item">
              <span class="label">已完成：</span>
              <el-progress :percentage="getPercentage(orderStats.completed)" color="#909399" />
              <span class="count">{{ orderStats.completed }} 单</span>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="12">
        <el-card>
          <template #header>
            <span>热门商品排行</span>
          </template>
          <el-table :data="hotProducts" :show-header="false">
            <el-table-column type="index" width="50" />
            <el-table-column label="商品">
              <template #default="{ row }">
                <div class="product-info">
                  <img :src="row.image" :alt="row.name" />
                  <span>{{ row.name }}</span>
                </div>
              </template>
            </el-table-column>
            <el-table-column label="销量" width="100">
              <template #default="{ row }">
                <el-tag type="success">{{ row.sales }} 件</el-tag>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>

    <!-- 商品分类统计 -->
    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="24">
        <el-card>
          <template #header>
            <span>商品分类统计</span>
          </template>
          <div class="category-stats">
            <div
              v-for="category in categoryStats"
              :key="category.name"
              class="category-item"
            >
              <div class="category-header">
                <span class="category-name">{{ category.name }}</span>
                <span class="category-count">{{ category.count }} 个商品</span>
              </div>
              <el-progress
                :percentage="getCategoryPercentage(category.count)"
                :color="category.color"
              />
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { ShoppingBag, Money, Goods, Clock } from '@element-plus/icons-vue'
import { useOrdersStore } from '../../stores/orders'
import { useProductsStore } from '../../stores/products'

const ordersStore = useOrdersStore()
const productsStore = useProductsStore()

onMounted(() => {
  ordersStore.initMockData()
})

const orderStats = computed(() => ordersStore.orderStats)

const hotProducts = computed(() => {
  return productsStore.hotProducts.slice(0, 5)
})

const categoryStats = computed(() => {
  const stats = {}
  const colors = {
    '富硒食品': '#67C23A',
    '热带水果': '#E6A23C',
    '手工艺品': '#409EFF',
    '全部商品': '#909399'
  }

  productsStore.products.forEach(product => {
    if (!stats[product.category]) {
      stats[product.category] = {
        name: product.category,
        count: 0,
        color: colors[product.category] || '#909399'
      }
    }
    stats[product.category].count++
  })

  return Object.values(stats)
})

const getPercentage = (count) => {
  if (orderStats.value.total === 0) return 0
  return Math.round((count / orderStats.value.total) * 100)
}

const getCategoryPercentage = (count) => {
  const total = productsStore.products.length
  if (total === 0) return 0
  return Math.round((count / total) * 100)
}
</script>

<style scoped>
.statistics {
  padding: 20px;
}

.stats-cards {
  margin-bottom: 20px;
}

.stat-card {
  display: flex;
  align-items: center;
  padding: 10px;
}

.stat-card :deep(.el-card__body) {
  display: flex;
  align-items: center;
  gap: 20px;
  width: 100%;
}

.stat-icon {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #333;
  margin-bottom: 8px;
}

.stat-label {
  font-size: 14px;
  color: #999;
}

.order-status-stats {
  padding: 10px 0;
}

.status-item {
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 20px;
}

.status-item:last-child {
  margin-bottom: 0;
}

.status-item .label {
  width: 80px;
  color: #666;
}

.status-item .el-progress {
  flex: 1;
}

.status-item .count {
  width: 60px;
  text-align: right;
  color: #666;
  font-size: 14px;
}

.product-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.product-info img {
  width: 40px;
  height: 40px;
  object-fit: cover;
  border-radius: 4px;
}

.category-stats {
  padding: 10px 0;
}

.category-item {
  margin-bottom: 25px;
}

.category-item:last-child {
  margin-bottom: 0;
}

.category-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
}

.category-name {
  font-weight: 500;
  color: #333;
}

.category-count {
  color: #999;
  font-size: 14px;
}
</style>

