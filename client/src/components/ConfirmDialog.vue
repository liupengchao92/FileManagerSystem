<script setup>
import { ref } from 'vue'
import { WarningFilled } from '@element-plus/icons-vue'

const dialogVisible = ref(false)
const items = ref([])
const resolvePromise = ref(null)

function open(itemsList) {
  items.value = itemsList
  dialogVisible.value = true
  return new Promise((resolve) => {
    resolvePromise.value = resolve
  })
}

function confirm() {
  dialogVisible.value = false
  resolvePromise.value(true)
}

function cancel() {
  dialogVisible.value = false
  resolvePromise.value(false)
}

defineExpose({ open })
</script>

<template>
  <el-dialog v-model="dialogVisible" title="确认删除" width="420px" :close-on-click-modal="false">
    <div class="confirm-body">
      <div class="confirm-icon">
        <el-icon :size="32" color="#e6a23c"><WarningFilled /></el-icon>
      </div>
      <div class="confirm-content">
        <p class="confirm-title">确定要删除以下 {{ items.length }} 项吗？</p>
        <p class="confirm-hint">此操作将永久删除文件，不可恢复。</p>
        <el-scrollbar max-height="160px">
          <ul class="confirm-list">
            <li v-for="item in items" :key="item.name">
              <el-tag size="small" :type="item.type === 'dir' ? 'warning' : 'primary'" effect="plain">
                {{ item.type === 'dir' ? '文件夹' : '文件' }}
              </el-tag>
              <span>{{ item.name }}</span>
            </li>
          </ul>
        </el-scrollbar>
      </div>
    </div>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="cancel">取消</el-button>
        <el-button type="danger" @click="confirm">确认删除</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<style scoped>
.confirm-body {
  display: flex;
  gap: 16px;
  align-items: flex-start;
}

.confirm-icon {
  flex-shrink: 0;
  margin-top: 2px;
}

.confirm-title {
  font-size: 15px;
  font-weight: 500;
  color: var(--text-primary);
  margin-bottom: 4px;
}

.confirm-hint {
  font-size: 13px;
  color: var(--text-secondary);
  margin-bottom: 12px;
}

.confirm-list {
  list-style: none;
  padding: 0;
}

.confirm-list li {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 0;
  font-size: 13px;
  color: var(--text-regular);
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}
</style>
