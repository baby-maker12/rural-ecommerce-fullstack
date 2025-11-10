<template>
  <div class="cart-page">
    <el-page-header @back="$router.back()" title="返回">
      <template #content>
        <span class="page-title">购物车</span>
      </template>
    </el-page-header>

    <div class="container">
      <el-card v-if="cartStore.items.length > 0">
        <el-table :data="cartStore.items" style="width: 100%">
          <el-table-column label="商品" width="400">
            <template #default="{ row }">
              <div class="product-info">
                <img :src="row.image" :alt="row.name" />
                <div>
                  <div class="product-name">{{ row.name }}</div>
                  <div class="product-spec">规格: {{ row.spec }}</div>
                </div>
              </div>
            </template>
          </el-table-column>
          
          <el-table-column label="单价" width="150">
            <template #default="{ row }">
              <span class="price">￥{{ row.price }}<span class="unit">元</span></span>
            </template>
          </el-table-column>
          
          <el-table-column label="数量" width="200">
            <template #default="{ row }">
              <el-input-number
                v-model="row.quantity"
                :min="1"
                :max="99"
                @change="updateQuantity(row.cartItemId, row.quantity)"
              />
            </template>
          </el-table-column>

          <el-table-column label="小计" width="150">
            <template #default="{ row }">
              <span class="subtotal">￥{{ (row.price * row.quantity).toFixed(2) }}<span class="unit">元</span></span>
            </template>
          </el-table-column>

          <el-table-column label="操作" width="100">
            <template #default="{ row }">
              <el-button type="danger" text @click="removeItem(row.cartItemId)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>

        <div class="cart-footer">
          <div class="cart-summary">
            <div class="summary-item">
              <span>商品总数：</span>
              <span class="value">{{ cartStore.totalItems }} 件</span>
            </div>
            <div class="summary-item total">
              <span>总计：</span>
              <span class="value">￥{{ cartStore.totalPrice.toFixed(2) }}<span class="unit">元</span></span>
            </div>
          </div>
          
          <div class="cart-actions">
            <el-button @click="cartStore.clearCart()">清空购物车</el-button>
            <el-button type="primary" size="large" @click="handleCheckout">
              去结算
            </el-button>
          </div>
        </div>
      </el-card>

      <el-empty v-else description="购物车是空的">
        <el-button type="primary" @click="$router.push('/products')">去逛逛</el-button>
      </el-empty>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useCartStore } from '../stores/cart'

const router = useRouter()
const cartStore = useCartStore()

const updateQuantity = (productId, quantity) => {
  cartStore.updateQuantity(productId, quantity)
}

const removeItem = (productId) => {
  cartStore.removeFromCart(productId)
  ElMessage.success('已从购物车移除')
}

const handleCheckout = () => {
  if (cartStore.items.length === 0) {
    ElMessage.warning('购物车是空的')
    return
  }
  router.push('/checkout')
}
</script>

<style scoped>
.cart-page {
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

.product-info {
  display: flex;
  gap: 15px;
  align-items: center;
}

.product-info img {
  width: 80px;
  height: 80px;
  object-fit: cover;
  border-radius: 4px;
}

.product-name {
  font-size: 16px;
  margin-bottom: 5px;
}

.product-spec {
  font-size: 12px;
  color: #999;
}

.price {
  color: #F56C6C;
  font-size: 16px;
  font-weight: bold;
}

.price .unit {
  font-size: 12px;
  margin-left: 2px;
}

.subtotal {
  color: #F56C6C;
  font-size: 18px;
  font-weight: bold;
}

.subtotal .unit {
  font-size: 14px;
  margin-left: 2px;
}

.cart-footer {
  margin-top: 30px;
  padding-top: 20px;
  border-top: 1px solid #eee;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.cart-summary {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.summary-item {
  font-size: 16px;
}

.summary-item.total {
  font-size: 20px;
  font-weight: bold;
}

.summary-item .value {
  color: #F56C6C;
  margin-left: 10px;
}

.summary-item .value .unit {
  font-size: 14px;
  margin-left: 2px;
}

.cart-actions {
  display: flex;
  gap: 15px;
}
</style>

