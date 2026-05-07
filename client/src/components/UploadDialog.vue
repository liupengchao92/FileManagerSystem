<script setup>
import { ref } from 'vue'
import { UploadFilled } from '@element-plus/icons-vue'
import { uploadFiles } from '../api/fileApi'

const props = defineProps({ currentPath: String })
const emit = defineEmits(['close', 'uploaded'])

const dialogVisible = ref(false)
const uploadRef = ref(null)
const fileList = ref([])
const uploading = ref(false)
const progress = ref(0)

function open() {
  fileList.value = []
  progress.value = 0
  uploading.value = false
  dialogVisible.value = true
}

function handleChange(uploadFile, uploadFiles) {
  fileList.value = uploadFiles
}

function handleCancel() {
  uploadRef.value?.clearFiles()
  fileList.value = []
  dialogVisible.value = false
}

async function submit() {
  uploading.value = true
  progress.value = 0
  try {
    const files = fileList.value.map(f => f.raw)
    await uploadFiles(props.currentPath, files, 'overwrite', (p) => {
      progress.value = p
    })
    uploadRef.value?.clearFiles()
    dialogVisible.value = false
    emit('uploaded')
  } catch (err) {
    console.error(err)
  } finally {
    uploading.value = false
  }
}

defineExpose({ open })
</script>

<template>
  <el-dialog v-model="dialogVisible" title="上传文件" width="500px" :close-on-click-modal="false">
    <div class="upload-body">
      <el-upload
        ref="uploadRef"
        drag
        multiple
        :auto-upload="false"
        :on-change="handleChange"
        :file-list="fileList"
      >
        <el-icon class="el-icon--upload" :size="48" color="#c0c4cc"><upload-filled /></el-icon>
        <div class="el-upload__text">
          将文件拖拽到此处，或 <em>点击选择文件</em>
        </div>
        <template #tip>
          <div class="el-upload__tip">支持多文件上传，单文件最大 2GB</div>
        </template>
      </el-upload>
      <el-progress
        v-if="uploading"
        :percentage="progress"
        :stroke-width="8"
        :status="progress === 100 ? 'success' : undefined"
        style="margin-top: 16px;"
      />
    </div>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleCancel" :disabled="uploading">取消</el-button>
        <el-button type="primary" :disabled="fileList.length === 0 || uploading" @click="submit">
          {{ uploading ? '上传中...' : '开始上传' }}
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<style scoped>
.upload-body {
  padding: 8px 0;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}
</style>
