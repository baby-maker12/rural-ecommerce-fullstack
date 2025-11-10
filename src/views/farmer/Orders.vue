<template>
  <div class="farmer-orders">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>订单管理</span>
          <el-radio-group v-model="statusFilter" size="small">
            <el-radio-button label="all">全部</el-radio-button>
            <el-radio-button label="pending">待发货</el-radio-button>
            <el-radio-button label="shipped">已发货</el-radio-button>
            <el-radio-button label="completed">已完成</el-radio-button>
          </el-radio-group>
        </div>
      </template>

      <el-table :data="filteredOrders" v-if="filteredOrders.length > 0">
        <el-table-column label="订单号" prop="orderNo" width="180" />

        <el-table-column label="商品信息" width="300">
          <template #default="{ row }">
            <div v-for="item in row.items" :key="item.id" class="order-item">
              <img :src="item.image" :alt="item.name" />
              <div>
                <div class="item-name">{{ item.name }}</div>
                <div class="item-spec">{{ item.spec }} x{{ item.quantity }}</div>
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="买家" prop="userName" width="120" />

        <el-table-column label="订单金额" width="120">
          <template #default="{ row }">
            <span class="price">￥{{ row.totalAmount.toFixed(2) }}</span>
          </template>
        </el-table-column>

        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column label="下单时间" width="180">
          <template #default="{ row }">
            {{ formatDate(row.createdAt) }}
          </template>
        </el-table-column>

        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button
              v-if="row.status === 'paid'"
              type="primary"
              size="small"
              @click="handleShip(row)"
            >
              发货
            </el-button>
            <el-button size="small" @click="viewOrderDetail(row)">
              查看详情
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-empty v-else description="暂无订单" />
    </el-card>

    <!-- 发货对话框 -->
    <el-dialog v-model="shipDialogVisible" title="填写物流信息" width="500px">
      <el-form :model="shipForm" :rules="shipRules" ref="shipFormRef" label-width="100px">
        <el-form-item label="物流公司" prop="trackingCompany">
          <el-select v-model="shipForm.trackingCompany" placeholder="请选择物流公司">
            <el-option label="顺丰速运" value="顺丰速运" />
            <el-option label="中通快递" value="中通快递" />
            <el-option label="圆通速递" value="圆通速递" />
            <el-option label="申通快递" value="申通快递" />
            <el-option label="韵达快递" value="韵达快递" />
          </el-select>
        </el-form-item>

        <el-form-item label="物流单号" prop="trackingNo">
          <el-input v-model="shipForm.trackingNo" placeholder="请输入物流单号" />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="shipDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmShip">确认发货</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useOrdersStore } from '../../stores/orders'
import { useUserStore } from '../../stores/user'

const router = useRouter()
const ordersStore = useOrdersStore()
const userStore = useUserStore()

const statusFilter = ref('all')
const shipDialogVisible = ref(false)
const shipFormRef = ref(null)
const currentOrder = ref(null)

const shipForm = ref({
  trackingCompany: '',
  trackingNo: ''
})

const shipRules = {
  trackingCompany: [
    { required: true, message: '请选择物流公司', trigger: 'change' }
  ],
  trackingNo: [
    { required: true, message: '请输入物流单号', trigger: 'blur' }
  ]
}

// 初始化模拟数据
onMounted(() => {
  ordersStore.initMockData()
})

const filteredOrders = computed(() => {
  const farmerId = userStore.userInfo.id || 1
  let orders = ordersStore.getOrdersByRole(farmerId, 'farmer')

  if (statusFilter.value !== 'all') {
    orders = orders.filter(order => order.status === statusFilter.value)
  }

  return orders
})

const getStatusType = (status) => {
  const types = {
    'pending': 'warning',
    'paid': 'warning',
    'shipped': 'primary',
    'completed': 'success',
    'cancelled': 'info'
  }
  return types[status] || 'info'
}

const getStatusText = (status) => {
  const texts = {
    'pending': '待支付',
    'paid': '待发货',
    'shipped': '已发货',
    'completed': '已完成',
    'cancelled': '已取消'
  }
  return texts[status] || '未知'
}

const formatDate = (dateStr) => {
  const date = new Date(dateStr)
  return date.toLocaleString('zh-CN')
}

const handleShip = (order) => {
  currentOrder.value = order
  shipForm.value = {
    trackingCompany: '',
    trackingNo: ''
  }
  shipDialogVisible.value = true
}

const confirmShip = async () => {
  if (!shipFormRef.value) return

  await shipFormRef.value.validate(async (valid) => {
    if (valid) {
      try {
        // 添加物流信息
        ordersStore.addTrackingInfo(currentOrder.value.id, shipForm.value)

        // 更新订单状态为已发货
        ordersStore.updateOrderStatus(currentOrder.value.id, 'shipped')

        ElMessage.success('发货成功')
        shipDialogVisible.value = false
      } catch (error) {
        ElMessage.error('发货失败，请重试')
      }
    }
  })
}

const viewOrderDetail = (order) => {
  ElMessage.info('订单详情功能开发中...')
}
</script>

<style scoped>
.farmer-orders {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.order-item {
  display: flex;
  gap: 10px;
  align-items: center;
  margin-bottom: 10px;
}

.order-item:last-child {
  margin-bottom: 0;
}

.order-item img {
  width: 50px;
  height: 50px;
  object-fit: cover;
  border-radius: 4px;
}

.item-name {
  font-size: 14px;
  margin-bottom: 4px;
}

.item-spec {
  font-size: 12px;
  color: #999;
}

.price {
  color: #F56C6C;
  font-weight: bold;
}
</style>

