<script setup>
import { ref } from 'vue'
import { Edit } from '@element-plus/icons-vue'

const dialogVisible = ref(false)
const currentName = ref('')
const newName = ref('')
const resolvePromise = ref(null)

function open(name) {
  currentName.value = name
  newName.value = name
  dialogVisible.value = true
  return new Promise((resolve) => {
    resolvePromise.value = resolve
  })
}

function confirm() {
  dialogVisible.value = false
  resolvePromise.value(newName.value.trim())
}

function cancel() {
  dialogVisible.value = false
  resolvePromise.value(null)
}

defineExpose({ open })
</script>

<template>
  <el-dialog v-model="dialogVisible" title="重命名" width="400px" :close-on-click-modal="false">
    <div class="rename-body">
      <div class="rename-current">
        <span class="rename-label">当前名称：</span>
        <span class="rename-value">{{ currentName }}</span>
      </div>
      <el-input
        v-model="newName"
        placeholder="输入新名称"
        @keyup.enter="confirm"
        :prefix-icon="Edit"
        clearable
      />
    </div>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="cancel">取消</el-button>
        <el-button type="primary" @click="confirm" :disabled="!newName.trim() || newName.trim() === currentName">
          确定
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<style scoped>
.rename-body {
  padding: 8px 0;
}

.rename-current {
  margin-bottom: 12px;
  padding: 8px 12px;
  background: #f5f7fa;
  border-radius: 4px;
  font-size: 13px;
}

.rename-label {
  color: var(--text-secondary);
}

.rename-value {
  color: var(--text-primary);
  font-weight: 500;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}
</style>
