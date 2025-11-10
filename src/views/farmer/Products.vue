<template>
  <div class="farmer-products">
    <div class="page-header">
      <h2>我的商品</h2>
      <el-button type="primary" @click="$router.push('/farmer/products/add')">
        <el-icon><Plus /></el-icon> 发布新商品
      </el-button>
    </div>

    <el-card v-if="myProducts.length > 0">
      <el-table :data="myProducts" style="width: 100%">
        <el-table-column prop="id" label="商品ID" width="80" />
        <el-table-column label="商品图片" width="100">
          <template #default="{ row }">
            <el-image :src="row.image" style="width: 60px; height: 60px; border-radius: 4px;" fit="cover" />
          </template>
        </el-table-column>
        <el-table-column prop="name" label="商品名称" min-width="150" />
        <el-table-column prop="category" label="分类" width="100" />
        <el-table-column label="价格" width="120">
          <template #default="{ row }">
            <span style="color: #F56C6C; font-weight: bold;">￥{{ row.price }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="stock" label="库存" width="100" />
        <el-table-column prop="sales" label="销量" width="100" />
        <el-table-column label="评分" width="100">
          <template #default="{ row }">
            <el-rate v-model="row.rating" disabled size="small" />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button size="small" type="primary" @click="handleEdit(row)">编辑</el-button>
            <el-button size="small" type="info" @click="handleView(row)">查看</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-empty v-else-if="currentFarmer" description="您还没有发布商品，快去发布吧！">
      <el-button type="primary" @click="$router.push('/farmer/products/add')">发布新商品</el-button>
    </el-empty>

    <el-alert v-else type="warning" title="提示" :closable="false" style="margin-top: 20px;">
      <p>当前登录用户未关联到农户信息。</p>
      <p>请使用以下农户名称之一进行登录：</p>
      <ul style="margin-top: 10px;">
        <li>李建国</li>
        <li>陈秀梅</li>
        <li>黄志强</li>
        <li>张丽华</li>
        <li>王德福</li>
        <li>何江涛</li>
      </ul>
    </el-alert>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { useProductsStore } from '../../stores/products'
import { useUserStore } from '../../stores/user'
import { useFarmersStore } from '../../stores/farmers'

const router = useRouter()
const productsStore = useProductsStore()
const userStore = useUserStore()
const farmersStore = useFarmersStore()

// 获取当前登录农户的信息
const currentFarmer = computed(() => {
  const farmerId = userStore.currentUser?.farmerId
  if (!farmerId) return null
  return farmersStore.getFarmerById(farmerId)
})

// 获取当前农户的所有产品
const myProducts = computed(() => {
  const farmerId = userStore.currentUser?.farmerId
  if (!farmerId) return []
  return productsStore.products.filter(p => p.farmerId === farmerId)
})

const handleEdit = (product) => {
  ElMessage.info('编辑功能开发中...')
  // router.push(`/farmer/products/edit/${product.id}`)
}

const handleView = (product) => {
  router.push(`/product/${product.id}`)
}

// 组件挂载时加载数据
onMounted(async () => {
  // 如果产品数据为空，则加载
  if (productsStore.products.length === 0) {
    await productsStore.fetchProducts()
  }
  // 如果农户数据为空，则加载
  if (farmersStore.farmers.length === 0) {
    await farmersStore.fetchFarmers()
  }
})
</script>

<style scoped>
.farmer-products {
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-header h2 {
  margin: 0;
  font-size: 24px;
  color: #333;
}
</style>
