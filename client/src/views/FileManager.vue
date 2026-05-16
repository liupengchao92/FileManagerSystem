<script setup>
import { ref, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { FolderAdd, Upload, Refresh, Download } from '@element-plus/icons-vue'
import { getFiles, deleteFile, renameFile, createFolder } from '../api/fileApi'
import Breadcrumb from '../components/Breadcrumb.vue'
import FileTable from '../components/FileTable.vue'
import UploadDialog from '../components/UploadDialog.vue'
import ConfirmDialog from '../components/ConfirmDialog.vue'
import RenameDialog from '../components/RenameDialog.vue'
import DownloadDialog from '../components/DownloadDialog.vue'

const currentPath = ref('')
const files = ref([])
const loading = ref(false)
const selectedFiles = ref([])

const fileTable = ref(null)
const uploadDialog = ref(null)
const confirmDialog = ref(null)
const renameDialog = ref(null)
const downloadDialog = ref(null)

const hasSelection = computed(() => selectedFiles.value.length > 0)

async function loadFiles() {
  loading.value = true
  try {
    const data = await getFiles(currentPath.value)
    files.value = data.files
  } catch {
    ElMessage.error('加载文件列表失败')
  } finally {
    loading.value = false
  }
}

function navigate(path) {
  currentPath.value = path
  loadFiles()
}

function navigateInto(name) {
  const sep = currentPath.value ? '/' : ''
  currentPath.value += sep + name
  loadFiles()
}

function buildTargetPath(name) {
  return currentPath.value ? currentPath.value + '/' + name : name
}

async function handleDelete(row) {
  const confirmed = await confirmDialog.value.open([row])
  if (!confirmed) return
  try {
    await deleteFile(buildTargetPath(row.name))
    ElMessage.success('删除成功')
    loadFiles()
  } catch (err) {
    ElMessage.error(err.response?.data?.message || '删除失败')
  }
}

async function handleRename(row) {
  const newName = await renameDialog.value.open(row.name)
  if (!newName) return
  try {
    await renameFile(buildTargetPath(row.name), newName)
    ElMessage.success('重命名成功')
    loadFiles()
  } catch (err) {
    ElMessage.error(err.response?.data?.message || '重命名失败')
  }
}

async function handleNewFolder() {
  try {
    const { value } = await ElMessageBox.prompt('请输入文件夹名称', '新建文件夹', {
      inputPattern: /.+/,
      inputErrorMessage: '名称不能为空',
    })
    await createFolder(currentPath.value, value)
    ElMessage.success('创建成功')
    loadFiles()
  } catch {
    // 用户取消
  }
}

function handleUpload() {
  uploadDialog.value?.open()
}

function handleUploaded() {
  ElMessage.success('上传成功')
  loadFiles()
}

function handleDownload(row) {
  downloadDialog.value?.open(row, buildTargetPath(row.name))
}

function handleBatchDownload() {
  downloadDialog.value?.openBatch(selectedFiles.value, currentPath.value)
}

function handleDownloaded() {
  ElMessage.success('下载完成')
  selectedFiles.value = []
  fileTable.value?.clearSelection()
}

function handleSelectionChange(selection) {
  selectedFiles.value = selection
}

onMounted(loadFiles)
</script>

<template>
  <div class="file-manager">
    <div class="toolbar">
      <div class="toolbar-left">
        <el-button type="primary" @click="handleNewFolder">
          <el-icon><FolderAdd /></el-icon> 新建文件夹
        </el-button>
        <el-button type="success" @click="handleUpload">
          <el-icon><Upload /></el-icon> 上传文件
        </el-button>
        <el-button v-if="hasSelection" type="warning" @click="handleBatchDownload">
          <el-icon><Download /></el-icon> 下载选中 ({{ selectedFiles.length }})
        </el-button>
      </div>
      <div class="toolbar-right">
        <el-button @click="loadFiles" :loading="loading">
          <el-icon><Refresh /></el-icon> 刷新
        </el-button>
      </div>
    </div>

    <Breadcrumb :currentPath="currentPath" @navigate="navigate" />

    <FileTable
      ref="fileTable"
      :files="files"
      :loading="loading"
      @navigate="navigateInto"
      @delete="handleDelete"
      @rename="handleRename"
      @download="handleDownload"
      @selection-change="handleSelectionChange"
    />

    <UploadDialog ref="uploadDialog" :currentPath="currentPath" @uploaded="handleUploaded" />
    <ConfirmDialog ref="confirmDialog" />
    <RenameDialog ref="renameDialog" />
    <DownloadDialog ref="downloadDialog" @close="handleDownloaded" />
  </div>
</template>

<style scoped>
.file-manager {
  background: #fff;
  border-radius: var(--radius-lg);
  padding: 24px;
  box-shadow: var(--shadow-card);
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  flex-wrap: wrap;
  gap: 12px;
}

.toolbar-left,
.toolbar-right {
  display: flex;
  gap: 8px;
  align-items: center;
  flex-wrap: wrap;
}

@media (max-width: 480px) {
  .toolbar {
    flex-direction: column;
    align-items: stretch;
  }
  .toolbar-left,
  .toolbar-right {
    justify-content: stretch;
  }
  .toolbar-left .el-button {
    flex: 1;
  }
}
</style>
