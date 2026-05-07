<script setup>
import { computed } from 'vue'

const props = defineProps({ currentPath: String })
const emit = defineEmits(['navigate'])

const segments = computed(() => {
  const parts = props.currentPath ? props.currentPath.split('/').filter(Boolean) : []
  return [{ name: '根目录', path: '' }, ...parts.map((p, i) => ({
    name: p,
    path: parts.slice(0, i + 1).join('/'),
  }))]
})

function go(path) {
  emit('navigate', path)
}
</script>

<template>
  <div class="breadcrumb-wrapper">
    <el-icon class="breadcrumb-icon"><HomeFilled /></el-icon>
    <el-breadcrumb separator="/">
      <el-breadcrumb-item v-for="s in segments" :key="s.path">
        <a href="#" @click.prevent="go(s.path)" :class="{ active: s.path === currentPath }">
          {{ s.name }}
        </a>
      </el-breadcrumb-item>
    </el-breadcrumb>
  </div>
</template>

<style scoped>
.breadcrumb-wrapper {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  background: #f8f9fb;
  border-radius: 6px;
  margin-bottom: 16px;
}

.breadcrumb-icon {
  color: var(--text-secondary);
  flex-shrink: 0;
}

.breadcrumb-wrapper :deep(.el-breadcrumb) {
  font-size: 14px;
}

.breadcrumb-wrapper :deep(.el-breadcrumb__item) {
  color: var(--text-secondary);
}

.breadcrumb-wrapper :deep(.el-breadcrumb__item a) {
  color: var(--text-secondary);
  text-decoration: none;
  transition: color 0.2s;
}

.breadcrumb-wrapper :deep(.el-breadcrumb__item a:hover),
.breadcrumb-wrapper :deep(.el-breadcrumb__item a.active) {
  color: var(--primary);
  font-weight: 500;
}

.breadcrumb-wrapper :deep(.el-breadcrumb__separator) {
  color: var(--border-color);
  font-weight: 600;
}
</style>
