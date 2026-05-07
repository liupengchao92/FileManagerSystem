<script setup>
import { ref, computed } from 'vue'
import { Download, FolderOpened, Document } from '@element-plus/icons-vue'
import { downloadFile, batchDownload } from '../api/fileApi'

const emit = defineEmits(['close'])

const dialogVisible = ref(false)
const mode = ref('single')
const fileName = ref('')
const sourcePath = ref('')
const batchItems = ref([])
const batchPaths = ref([])
const downloading = ref(false)
const errorMsg = ref('')

const dialogTitle = computed(() => {
  if (mode.value === 'batch') return `批量下载 (${batchItems.value.length} 项)`
  return '下载文件'
})

const canDownload = computed(() => !downloading.value)

function open(file, filePath) {
  mode.value = 'single'
  fileName.value = file.name
  sourcePath.value = filePath
  batchItems.value = []
  batchPaths.value = []
  downloading.value = false
  errorMsg.value = ''
  dialogVisible.value = true
}

function openBatch(items, currentDir) {
  mode.value = 'batch'
  batchItems.value = items
  batchPaths.value = items.map(item => {
    return currentDir ? currentDir + '/' + item.name : item.name
  })
  fileName.value = ''
  sourcePath.value = ''
  downloading.value = false
  errorMsg.value = ''
  dialogVisible.value = true
}

async function startDownload() {
  downloading.value = true
  errorMsg.value = ''
  try {
    if (mode.value === 'batch') {
      await batchDownload(batchPaths.value)
    } else {
      await downloadFile(sourcePath.value)
    }
    dialogVisible.value = false
    emit('close')
  } catch (err) {
    errorMsg.value = err.message
    downloading.value = false
  }
}

function handleCancel() {
  if (downloading.value) return
  dialogVisible.value = false
}

defineExpose({ open, openBatch })
</script>

<template>
  <el-dialog v-model="dialogVisible" :title="dialogTitle" width="520px" :close-on-click-modal="!downloading">
    <div class="download-body">
      <div v-if="mode === 'single'" class="file-info">
        <el-icon :size="20" color="#409eff"><FolderOpened /></el-icon>
        <span class="file-info-name">{{ fileName }}</span>
      </div>

      <div v-if="mode === 'batch'" class="batch-list">
        <div class="batch-header">
          <span>已选择 {{ batchItems.length }} 项 — 将打包为 ZIP 下载</span>
        </div>
        <el-scrollbar max-height="140px">
          <div v-for="item in batchItems" :key="item.name" class="batch-item">
            <el-icon :size="16" :color="item.type === 'dir' ? '#e6a23c' : '#409eff'">
              <component :is="item.type === 'dir' ? FolderOpened : Document" />
            </el-icon>
            <span>{{ item.name }}</span>
            <el-tag v-if="item.type === 'dir'" size="small" type="warning" effect="plain">文件夹</el-tag>
            <el-tag v-else size="small" type="primary" effect="plain">文件</el-tag>
          </div>
        </el-scrollbar>
      </div>

      <div v-if="downloading" class="downloading-hint">
        <el-icon class="is-loading" :size="18" color="#409eff"><Download /></el-icon>
        <span>{{ mode === 'batch' ? '正在打包并下载 ZIP...' : '正在下载...' }}</span>
      </div>

      <el-alert
        v-if="errorMsg"
        :title="errorMsg"
        type="error"
        show-icon
        :closable="false"
        style="margin-top: 12px;"
      />
    </div>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleCancel" :disabled="downloading">取消</el-button>
        <el-button
          type="primary"
          :disabled="!canDownload"
          :loading="downloading"
          @click="startDownload"
        >
          {{ downloading ? '下载中...' : '开始下载' }}
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<style scoped>
.download-body {
  padding: 8px 0;
}

.file-info {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 16px;
  background: #ecf5ff;
  border-radius: 6px;
}

.file-info-name {
  font-size: 14px;
  font-weight: 500;
  color: var(--primary);
}

.batch-list {
  background: #f8f9fb;
  border-radius: 6px;
  padding: 10px 12px;
}

.batch-header {
  font-size: 13px;
  color: var(--text-secondary);
  margin-bottom: 8px;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--border-color);
}

.batch-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 0;
  font-size: 13px;
  color: var(--text-regular);
}

.downloading-hint {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  background: #ecf5ff;
  border-radius: 6px;
  margin-top: 12px;
  font-size: 14px;
  color: var(--text-primary);
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}
</style>
