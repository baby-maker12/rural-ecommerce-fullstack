<template>
  <div class="add-product">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>发布商品</span>
          <el-tag type="info">提交后需等待管理员审核</el-tag>
        </div>
      </template>

      <el-form :model="form" :rules="rules" ref="formRef" label-width="120px" style="max-width: 800px">
        <el-form-item label="商品名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入商品名称" />
        </el-form-item>

        <el-form-item label="商品分类" prop="category">
          <el-select v-model="form.category" placeholder="请选择商品分类">
            <el-option label="富硒食品" value="富硒食品" />
            <el-option label="热带水果" value="热带水果" />
            <el-option label="手工艺品" value="手工艺品" />
          </el-select>
        </el-form-item>

        <el-form-item label="商品价格" prop="price">
          <el-input-number v-model="form.price" :min="0" :precision="2" :step="0.1" />
          <span class="unit">元</span>
        </el-form-item>

        <el-form-item label="原价" prop="originalPrice">
          <el-input-number v-model="form.originalPrice" :min="0" :precision="2" :step="0.1" />
          <span class="unit">元（选填，用于显示优惠）</span>
        </el-form-item>

        <el-form-item label="库存数量" prop="stock">
          <el-input-number v-model="form.stock" :min="0" />
          <span class="unit">件</span>
        </el-form-item>

        <el-form-item label="产地" prop="origin">
          <el-input v-model="form.origin" placeholder="例如：广西博白县江宁镇四联村" />
        </el-form-item>

        <el-form-item label="商品规格" prop="specs">
          <el-tag
            v-for="spec in form.specs"
            :key="spec"
            closable
            @close="removeSpec(spec)"
            style="margin-right: 10px"
          >
            {{ spec }}
          </el-tag>
          <el-input
            v-if="specInputVisible"
            ref="specInputRef"
            v-model="specInputValue"
            size="small"
            style="width: 100px"
            @keyup.enter="handleSpecInputConfirm"
            @blur="handleSpecInputConfirm"
          />
          <el-button v-else size="small" @click="showSpecInput">+ 添加规格</el-button>
        </el-form-item>

        <el-form-item label="商品图片">
          <div class="image-upload-tip">
            <el-icon><Picture /></el-icon>
            <span>建议上传商品实拍图，尺寸800x800像素</span>
          </div>
          <el-input v-model="form.imageUrl" placeholder="请输入图片URL（示例项目使用）" />
        </el-form-item>

        <el-form-item label="商品描述" prop="description">
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="6"
            placeholder="请详细描述商品的特点、营养价值、食用方法等"
          />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleSubmit" :loading="submitting">
            提交审核
          </el-button>
          <el-button @click="$router.back()">取消</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Picture } from '@element-plus/icons-vue'
import { useProductsStore } from '../../stores/products'

const router = useRouter()
const productsStore = useProductsStore()

const formRef = ref(null)
const submitting = ref(false)
const specInputVisible = ref(false)
const specInputValue = ref('')
const specInputRef = ref(null)

const form = reactive({
  name: '',
  category: '',
  price: 0,
  originalPrice: 0,
  stock: 0,
  origin: '广西博白县江宁镇四联村',
  specs: ['500g', '1kg'],
  imageUrl: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=400',
  description: ''
})

const rules = {
  name: [
    { required: true, message: '请输入商品名称', trigger: 'blur' }
  ],
  category: [
    { required: true, message: '请选择商品分类', trigger: 'change' }
  ],
  price: [
    { required: true, message: '请输入商品价格', trigger: 'blur' },
    { type: 'number', min: 0.01, message: '价格必须大于0', trigger: 'blur' }
  ],
  stock: [
    { required: true, message: '请输入库存数量', trigger: 'blur' },
    { type: 'number', min: 1, message: '库存必须大于0', trigger: 'blur' }
  ],
  origin: [
    { required: true, message: '请输入产地', trigger: 'blur' }
  ],
  description: [
    { required: true, message: '请输入商品描述', trigger: 'blur' },
    { min: 10, message: '商品描述至少10个字符', trigger: 'blur' }
  ]
}

const removeSpec = (spec) => {
  form.specs = form.specs.filter(s => s !== spec)
}

const showSpecInput = () => {
  specInputVisible.value = true
  nextTick(() => {
    specInputRef.value?.focus()
  })
}

const handleSpecInputConfirm = () => {
  if (specInputValue.value && !form.specs.includes(specInputValue.value)) {
    form.specs.push(specInputValue.value)
  }
  specInputVisible.value = false
  specInputValue.value = ''
}

const handleSubmit = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid) => {
    if (valid) {
      if (form.specs.length === 0) {
        ElMessage.warning('请至少添加一个商品规格')
        return
      }

      submitting.value = true

      try {
        // 模拟提交
        await new Promise(resolve => setTimeout(resolve, 1000))

        // 这里可以调用 productsStore 添加商品
        // productsStore.addProduct(form)

        ElMessage.success('商品已提交审核，请等待管理员审核')
        router.push('/farmer/products')
      } catch (error) {
        ElMessage.error('提交失败，请重试')
      } finally {
        submitting.value = false
      }
    }
  })
}
</script>

<style scoped>
.add-product {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.unit {
  margin-left: 10px;
  color: #999;
  font-size: 14px;
}

.image-upload-tip {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #999;
  font-size: 14px;
  margin-bottom: 10px;
}
</style>

