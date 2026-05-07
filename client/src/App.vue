<script setup>
import { FolderOpened } from '@element-plus/icons-vue'
import FileManager from './views/FileManager.vue'
</script>

<template>
  <div class="app-wrapper">
    <header class="app-header">
      <div class="header-inner">
        <div class="header-left">
          <el-icon :size="28" color="#fff"><FolderOpened /></el-icon>
          <div class="header-title">
            <h1>文件管理系统</h1>
            <span class="header-subtitle">本地文件管理器</span>
          </div>
        </div>
        <div class="header-right">
          <span class="header-tip">本地服务 · 单机运行</span>
        </div>
      </div>
    </header>
    <main class="app-main">
      <FileManager />
    </main>
  </div>
</template>

<style scoped>
.app-wrapper {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.app-header {
  background: linear-gradient(135deg, #409eff 0%, #337ecc 100%);
  color: #fff;
  box-shadow: 0 2px 8px rgba(64, 158, 255, 0.3);
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-inner {
  max-width: 1200px;
  margin: 0 auto;
  padding: 16px 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.header-title h1 {
  font-size: 20px;
  font-weight: 600;
  letter-spacing: 0.5px;
}

.header-subtitle {
  font-size: 12px;
  opacity: 0.8;
  display: block;
  margin-top: 2px;
}

.header-right {
  display: flex;
  align-items: center;
}

.header-tip {
  font-size: 13px;
  opacity: 0.75;
  background: rgba(255, 255, 255, 0.15);
  padding: 4px 12px;
  border-radius: 20px;
}

.app-main {
  flex: 1;
  max-width: 1200px;
  width: 100%;
  margin: 0 auto;
  padding: 24px;
}

@media (max-width: 768px) {
  .app-main {
    padding: 12px;
  }
  .header-inner {
    padding: 12px 16px;
  }
  .header-title h1 {
    font-size: 16px;
  }
  .header-tip {
    display: none;
  }
}
</style>
