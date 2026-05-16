<script setup>
import { ref } from 'vue'
import { Folder, Document, Download, Edit, Delete } from '@element-plus/icons-vue'
import { formatSize, formatTime } from '../utils/format'

const props = defineProps({ files: Array, loading: Boolean })
const emit = defineEmits(['navigate', 'delete', 'rename', 'download', 'selection-change'])

const tableRef = ref(null)

function clearSelection() {
  tableRef.value?.clearSelection()
}

defineExpose({ clearSelection })

function rowClick(row) {
  if (row.type === 'dir') emit('navigate', row.name)
}

function handleDelete(row) {
  emit('delete', row)
}

function handleRename(row) {
  emit('rename', row)
}

function handleDownload(row) {
  emit('download', row)
}

function handleSelectionChange(selection) {
  emit('selection-change', selection)
}
</script>

<template>
  <el-table
    ref="tableRef"
    :data="files"
    v-loading="loading"
    stripe
    @row-click="rowClick"
    @selection-change="handleSelectionChange"
    style="width: 100%; cursor: pointer;"
    :cell-style="{ padding: '10px 0' }"
  >
    <el-table-column type="selection" width="44" />
    <el-table-column label="名称" min-width="320">
      <template #default="{ row }">
        <div class="file-name-cell">
          <el-icon :size="22" :color="row.type === 'dir' ? '#e6a23c' : '#409eff'">
            <component :is="row.type === 'dir' ? Folder : Document" />
          </el-icon>
          <span class="file-name-text">{{ row.name }}</span>
          <el-tag v-if="row.type === 'dir'" size="small" type="warning" effect="plain" class="file-tag">文件夹</el-tag>
        </div>
      </template>
    </el-table-column>
    <el-table-column label="大小" width="100" align="center">
      <template #default="{ row }">
        <span class="cell-text">{{ formatSize(row.size) }}</span>
      </template>
    </el-table-column>
    <el-table-column label="修改时间" width="180" align="center">
      <template #default="{ row }">
        <span class="cell-text">{{ formatTime(row.mtime) }}</span>
      </template>
    </el-table-column>
    <el-table-column label="操作" width="200" fixed="right" align="center">
      <template #default="{ row }">
        <div class="action-btns" @click.stop>
          <el-tooltip content="下载" placement="top">
            <el-button text size="small" type="primary" @click="handleDownload(row)">
              <el-icon><Download /></el-icon>
            </el-button>
          </el-tooltip>
          <el-tooltip content="重命名" placement="top">
            <el-button text size="small" @click="handleRename(row)">
              <el-icon><Edit /></el-icon>
            </el-button>
          </el-tooltip>
          <el-tooltip content="删除" placement="top">
            <el-button text size="small" type="danger" @click="handleDelete(row)">
              <el-icon><Delete /></el-icon>
            </el-button>
          </el-tooltip>
        </div>
      </template>
    </el-table-column>
  </el-table>
</template>

<style scoped>
.file-name-cell {
  display: flex;
  align-items: center;
  gap: 8px;
  padding-left: 8px;
}

.file-name-text {
  font-size: 14px;
  color: var(--text-primary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.file-tag {
  flex-shrink: 0;
}

.cell-text {
  font-size: 13px;
  color: var(--text-regular);
}

.action-btns {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 2px;
}

:deep(.el-table__row) {
  transition: background-color 0.2s;
}

:deep(.el-table__row:hover) {
  background-color: #ecf5ff !important;
}
</style>
