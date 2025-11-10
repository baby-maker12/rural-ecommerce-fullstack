<template>
  <div class="order-success-page">
    <div class="container">
      <el-result
        icon="success"
        title="订单提交成功！"
        sub-title="感谢您的购买，我们会尽快为您发货"
      >
        <template #extra>
          <div class="order-info" v-if="order">
            <div class="info-item">
              <span class="label">订单号：</span>
              <span class="value">{{ order.orderNo }}</span>
            </div>
            <div class="info-item">
              <span class="label">订单金额：</span>
              <span class="value price">￥{{ order.totalAmount.toFixed(2) }}<span class="unit">元</span></span>
            </div>
            <div class="info-item">
              <span class="label">支付方式：</span>
              <span class="value">{{ paymentMethodText }}</span>
            </div>
          </div>
          
          <div class="actions">
            <el-button type="primary" @click="$router.push('/')">
              返回首页
            </el-button>
            <el-button @click="viewOrder">
              查看订单
            </el-button>
          </div>
        </template>
      </el-result>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useOrdersStore } from '../stores/orders'

const route = useRoute()
const router = useRouter()
const ordersStore = useOrdersStore()

const order = ref(null)

const paymentMethodText = computed(() => {
  const methods = {
    'alipay': '支付宝',
    'wechat': '微信支付'
  }
  return methods[order.value?.paymentMethod] || '未知'
})

const viewOrder = () => {
  if (order.value) {
    router.push('/order-detail/' + order.value.id)
  }
}

onMounted(() => {
  const orderId = route.query.orderId
  if (orderId) {
    order.value = ordersStore.getOrderById(orderId)
  }
})
</script>

<style scoped>
.order-success-page {
  min-height: 100vh;
  background-color: #f5f5f5;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.container {
  max-width: 600px;
  width: 100%;
  background: #fff;
  border-radius: 8px;
  padding: 40px;
}

.order-info {
  margin: 30px 0;
  padding: 20px;
  background-color: #f9f9f9;
  border-radius: 8px;
}

.info-item {
  display: flex;
  justify-content: space-between;
  margin-bottom: 15px;
  font-size: 16px;
}

.info-item:last-child {
  margin-bottom: 0;
}

.label {
  color: #666;
}

.value {
  font-weight: 500;
}

.value.price {
  color: #F56C6C;
  font-size: 20px;
  font-weight: bold;
}

.value.price .unit {
  font-size: 14px;
  margin-left: 2px;
}

.actions {
  display: flex;
  gap: 15px;
  justify-content: center;
  margin-top: 30px;
}
</style>

