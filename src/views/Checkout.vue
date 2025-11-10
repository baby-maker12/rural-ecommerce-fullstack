<template>
  <div class="checkout-page">
    <el-page-header @back="$router.back()" title="返回">
      <template #content>
        <span class="page-title">确认订单</span>
      </template>
    </el-page-header>

    <div class="container">
      <el-card class="address-card">
        <template #header>
          <div class="card-header">
            <el-icon><Location /></el-icon>
            <span>收货地址</span>
          </div>
        </template>
        
        <el-form :model="orderForm" :rules="rules" ref="formRef" label-width="100px">
          <el-form-item label="收货人" prop="receiverName">
            <el-input v-model="orderForm.receiverName" placeholder="请输入收货人姓名" />
          </el-form-item>
          
          <el-form-item label="联系电话" prop="receiverPhone">
            <el-input v-model="orderForm.receiverPhone" placeholder="请输入联系电话" />
          </el-form-item>
          
          <el-form-item label="收货地址" prop="address">
            <el-input
              v-model="orderForm.address"
              type="textarea"
              :rows="3"
              placeholder="请输入详细地址"
            />
          </el-form-item>
        </el-form>
      </el-card>

      <el-card class="goods-card">
        <template #header>
          <div class="card-header">
            <el-icon><ShoppingBag /></el-icon>
            <span>商品清单</span>
          </div>
        </template>
        
        <div class="goods-list">
          <div v-for="item in cartStore.items" :key="item.cartItemId" class="goods-item">
            <img :src="item.image" :alt="item.name" />
            <div class="goods-info">
              <div class="goods-name">{{ item.name }}</div>
              <div class="goods-spec">规格: {{ item.spec }}</div>
            </div>
            <div class="goods-price">￥{{ item.price }}<span class="unit">元</span></div>
            <div class="goods-quantity">x{{ item.quantity }}</div>
            <div class="goods-subtotal">￥{{ (item.price * item.quantity).toFixed(2) }}<span class="unit">元</span></div>
          </div>
        </div>
      </el-card>

      <el-card class="payment-card">
        <template #header>
          <div class="card-header">
            <el-icon><Wallet /></el-icon>
            <span>支付方式</span>
          </div>
        </template>
        
        <el-radio-group v-model="orderForm.paymentMethod" class="payment-methods">
          <el-radio label="alipay">
            <div class="payment-option">
              <el-icon :size="24"><CreditCard /></el-icon>
              <span>支付宝</span>
            </div>
          </el-radio>
          <el-radio label="wechat">
            <div class="payment-option">
              <el-icon :size="24"><ChatDotRound /></el-icon>
              <span>微信支付</span>
            </div>
          </el-radio>
        </el-radio-group>
      </el-card>

      <el-card class="summary-card">
        <div class="summary-row">
          <span>商品总数：</span>
          <span>{{ cartStore.totalItems }} 件</span>
        </div>
        <div class="summary-row">
          <span>商品总价：</span>
          <span>￥{{ cartStore.totalPrice.toFixed(2) }}<span class="unit">元</span></span>
        </div>
        <div class="summary-row">
          <span>运费：</span>
          <span>￥0.00<span class="unit">元</span></span>
        </div>
        <el-divider />
        <div class="summary-row total">
          <span>应付总额：</span>
          <span class="total-price">￥{{ cartStore.totalPrice.toFixed(2) }}<span class="unit">元</span></span>
        </div>
      </el-card>

      <div class="submit-section">
        <el-button type="primary" size="large" :loading="submitting" @click="handleSubmit">
          提交订单
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Location, ShoppingBag, Wallet, CreditCard, ChatDotRound } from '@element-plus/icons-vue'
import { useCartStore } from '../stores/cart'
import { useUserStore } from '../stores/user'
import { useOrdersStore } from '../stores/orders'

const router = useRouter()
const cartStore = useCartStore()
const userStore = useUserStore()
const ordersStore = useOrdersStore()

const formRef = ref(null)
const submitting = ref(false)

const orderForm = reactive({
  receiverName: '',
  receiverPhone: '',
  address: '',
  paymentMethod: 'alipay',
  remark: ''
})

const rules = {
  receiverName: [
    { required: true, message: '请输入收货人姓名', trigger: 'blur' }
  ],
  receiverPhone: [
    { required: true, message: '请输入联系电话', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ],
  address: [
    { required: true, message: '请输入收货地址', trigger: 'blur' }
  ]
}

const handleSubmit = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (valid) {
      submitting.value = true
      
      try {
        // 创建订单
        const order = ordersStore.createOrder({
          userId: userStore.userInfo.id || 1,
          userName: userStore.userInfo.name || '买家用户',
          items: cartStore.items.map(item => ({
            ...item,
            farmerId: 1 // 模拟农户ID
          })),
          totalAmount: cartStore.totalPrice,
          shippingAddress: orderForm.address,
          contactPhone: orderForm.receiverPhone,
          paymentMethod: orderForm.paymentMethod,
          remark: orderForm.remark
        })
        
        // 清空购物车
        cartStore.clearCart()
        
        ElMessage.success('订单提交成功！')
        
        // 跳转到订单详情或订单列表
        setTimeout(() => {
          router.push('/order-success?orderId=' + order.id)
        }, 1000)
      } catch (error) {
        ElMessage.error('订单提交失败，请重试')
      } finally {
        submitting.value = false
      }
    }
  })
}
</script>

<style scoped>
.checkout-page {
  min-height: 100vh;
  background-color: #f5f5f5;
  padding: 20px;
}

.page-title {
  font-size: 18px;
  font-weight: bold;
}

.container {
  max-width: 900px;
  margin: 20px auto;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 16px;
  font-weight: bold;
}

.address-card,
.goods-card,
.payment-card,
.summary-card {
  margin-bottom: 20px;
}

.goods-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.goods-item {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 15px;
  background-color: #f9f9f9;
  border-radius: 8px;
}

.goods-item img {
  width: 80px;
  height: 80px;
  object-fit: cover;
  border-radius: 4px;
}

.goods-info {
  flex: 1;
}

.goods-name {
  font-size: 16px;
  margin-bottom: 5px;
}

.goods-spec {
  font-size: 12px;
  color: #999;
}

.goods-price {
  color: #F56C6C;
  font-weight: bold;
  width: 80px;
  text-align: right;
}

.goods-price .unit {
  font-size: 12px;
  margin-left: 2px;
}

.goods-quantity {
  color: #666;
  width: 60px;
  text-align: center;
}

.goods-subtotal {
  color: #F56C6C;
  font-weight: bold;
  font-size: 18px;
  width: 100px;
  text-align: right;
}

.goods-subtotal .unit {
  font-size: 14px;
  margin-left: 2px;
}

.payment-methods {
  display: flex;
  gap: 20px;
}

.payment-option {
  display: flex;
  align-items: center;
  gap: 8px;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 15px;
  font-size: 16px;
}

.summary-row .unit {
  font-size: 12px;
  margin-left: 2px;
}

.summary-row.total {
  font-size: 20px;
  font-weight: bold;
  color: #F56C6C;
}

.total-price {
  font-size: 24px;
}

.total-price .unit {
  font-size: 16px;
  margin-left: 2px;
}

.submit-section {
  text-align: center;
  margin-top: 30px;
}

.submit-section .el-button {
  width: 300px;
}
</style>

