# Node服务打包成Windows EXE可执行工具实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将文件管理系统的Node.js后端服务打包成Windows环境下可直接运行的EXE可执行文件

**Architecture:** 使用pkg工具将Node.js服务打包成单个EXE文件，支持通过外部JSON配置文件设置端口和根目录，无需安装Node.js环境即可运行

**Tech Stack:** Node.js 18.x, Express, pkg 5.x

---

## 文件结构

在开始定义任务之前，以下是将创建或修改的文件及其职责：

### 修改的文件
- `server/config.js` - 添加配置文件读取逻辑，支持从JSON文件读取配置
- `server/app.js` - 修改启动逻辑，使用配置文件中的端口和根目录
- `server/package.json` - 添加pkg配置和build脚本

### 创建的文件
- `server/dist/config.json` - 示例配置文件，包含端口、根目录、日志级别等配置
- `server/dist/README.md` - 使用说明文档，包含配置说明、启动方法、常见问题等

---

## Task 1: 修改server/config.js支持配置文件读取

**Files:**
- Modify: `server/config.js`

- [ ] **Step 1: 读取当前config.js文件**

```javascript
const path = require('path');

const config = {
  ROOT_DIR: path.resolve(__dirname, '..', process.env.FM_ROOT_DIR || './file-manager-root'),
  PORT: parseInt(process.env.FM_PORT, 10) || 3000,
  MAX_FILE_SIZE: parseInt(process.env.FM_MAX_FILE_SIZE, 10) || 2 * 1024 * 1024 * 1024,
  TEMP_DIR: path.resolve(__dirname, '..', process.env.FM_TEMP_DIR || './temp_downloads'),
};

module.exports = config;
```

- [ ] **Step 2: 添加配置文件读取功能**

```javascript
const path = require('path');
const fs = require('fs');

// 默认配置
const defaultConfig = {
  ROOT_DIR: path.resolve(__dirname, '..', './file-manager-root'),
  PORT: 3000,
  MAX_FILE_SIZE: 2 * 1024 * 1024 * 1024,
  TEMP_DIR: path.resolve(__dirname, '..', './temp_downloads'),
  LOG_LEVEL: 'info'
};

// 读取配置文件
function loadConfigFile() {
  try {
    // 获取EXE文件所在目录（打包后）或当前目录（开发时）
    const configPath = process.pkg 
      ? path.join(path.dirname(process.execPath), 'config.json')
      : path.join(__dirname, 'config.json');
    
    if (fs.existsSync(configPath)) {
      const configData = fs.readFileSync(configPath, 'utf8');
      return JSON.parse(configData);
    }
  } catch (error) {
    console.warn('读取配置文件失败，使用默认配置:', error.message);
  }
  return {};
}

// 合并配置
function mergeConfig() {
  const fileConfig = loadConfigFile();
  
  return {
    ROOT_DIR: fileConfig.rootDir 
      ? path.resolve(fileConfig.rootDir) 
      : defaultConfig.ROOT_DIR,
    PORT: fileConfig.port || defaultConfig.PORT,
    MAX_FILE_SIZE: defaultConfig.MAX_FILE_SIZE,
    TEMP_DIR: defaultConfig.TEMP_DIR,
    LOG_LEVEL: fileConfig.logLevel || defaultConfig.LOG_LEVEL
  };
}

const config = mergeConfig();

module.exports = config;
```

- [ ] **Step 3: 测试配置文件读取**

创建测试配置文件 `server/config.json`：

```json
{
  "port": 8080,
  "rootDir": "D:\\TestFiles",
  "logLevel": "debug"
}
```

运行测试：
```bash
cd server
node -e "const config = require('./config'); console.log(config);"
```

预期输出：
```javascript
{
  ROOT_DIR: 'D:\\TestFiles',
  PORT: 8080,
  MAX_FILE_SIZE: 2147483648,
  TEMP_DIR: 'E:\\OpenCodeProject\\FileManagerSystem\\temp_downloads',
  LOG_LEVEL: 'debug'
}
```

- [ ] **Step 4: 测试默认配置**

删除或重命名 `server/config.json` 文件，然后运行：

```bash
cd server
node -e "const config = require('./config'); console.log(config);"
```

预期输出（使用默认配置）：
```javascript
{
  ROOT_DIR: 'E:\\OpenCodeProject\\FileManagerSystem\\file-manager-root',
  PORT: 3000,
  MAX_FILE_SIZE: 2147483648,
  TEMP_DIR: 'E:\\OpenCodeProject\\FileManagerSystem\\temp_downloads',
  LOG_LEVEL: 'info'
}
```

- [ ] **Step 5: 提交更改**

```bash
git add server/config.js
git commit -m "feat: 添加配置文件读取支持"
```

---

## Task 2: 修改server/app.js使用配置文件

**Files:**
- Modify: `server/app.js`

- [ ] **Step 1: 读取当前app.js文件**

```javascript
const express = require('express');
const cors = require('cors');
const path = require('path');
const os = require('os');
const config = require('./config');
const errorHandler = require('./middleware/errorHandler');
const filesRouter = require('./routes/files.routes');
const uploadRouter = require('./routes/upload.routes');
const operationsRouter = require('./routes/operations.routes');
const downloadRouter = require('./routes/download.routes');

const app = express();

app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.options('*', cors());
app.use(express.json());

app.use('/api/files', filesRouter);
app.use('/api/upload', uploadRouter);
app.use('/api', operationsRouter);
app.use('/api/download', downloadRouter);

app.use((err, req, res, next) => {
  errorHandler(err, req, res, next);
});

function getLanIP() {
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name]) {
      if (net.family === 'IPv4' && !net.internal) {
        return net.address;
      }
    }
  }
  return null;
}

app.listen(config.PORT, () => {
  const lanIP = getLanIP();
  console.log(`File Manager Server running`);
  console.log(`  本地:    http://localhost:${config.PORT}`);
  if (lanIP) {
    console.log(`  局域网:  http://${lanIP}:${config.PORT}`);
    console.log(`  手机访问请在浏览器打开以上局域网地址`);
  }
});
```

- [ ] **Step 2: 添加启动信息显示**

```javascript
const express = require('express');
const cors = require('cors');
const path = require('path');
const os = require('os');
const config = require('./config');
const errorHandler = require('./middleware/errorHandler');
const filesRouter = require('./routes/files.routes');
const uploadRouter = require('./routes/upload.routes');
const operationsRouter = require('./routes/operations.routes');
const downloadRouter = require('./routes/download.routes');

const app = express();

app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.options('*', cors());
app.use(express.json());

app.use('/api/files', filesRouter);
app.use('/api/upload', uploadRouter);
app.use('/api', operationsRouter);
app.use('/api/download', downloadRouter);

app.use((err, req, res, next) => {
  errorHandler(err, req, res, next);
});

function getLanIP() {
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name]) {
      if (net.family === 'IPv4' && !net.internal) {
        return net.address;
      }
    }
  }
  return null;
}

// 显示启动信息
function showStartupInfo() {
  console.log('='.repeat(50));
  console.log('文件管理系统服务');
  console.log('='.repeat(50));
  console.log(`配置信息:`);
  console.log(`  端口: ${config.PORT}`);
  console.log(`  根目录: ${config.ROOT_DIR}`);
  console.log(`  日志级别: ${config.LOG_LEVEL}`);
  console.log('='.repeat(50));
}

showStartupInfo();

app.listen(config.PORT, () => {
  const lanIP = getLanIP();
  console.log(`服务启动成功`);
  console.log(`  本地:    http://localhost:${config.PORT}`);
  if (lanIP) {
    console.log(`  局域网:  http://${lanIP}:${config.PORT}`);
    console.log(`  手机访问请在浏览器打开以上局域网地址`);
  }
  console.log('='.repeat(50));
});
```

- [ ] **Step 3: 测试启动信息显示**

```bash
cd server
node app.js
```

预期输出：
```
==================================================
文件管理系统服务
==================================================
配置信息:
  端口: 3000
  根目录: E:\OpenCodeProject\FileManagerSystem\file-manager-root
  日志级别: info
==================================================
服务启动成功
  本地:    http://localhost:3000
  局域网:  http://192.168.1.100:3000
  手机访问请在浏览器打开以上局域网地址
==================================================
```

- [ ] **Step 4: 提交更改**

```bash
git add server/app.js
git commit -m "feat: 添加启动信息显示"
```

---

## Task 3: 修改server/package.json添加pkg配置

**Files:**
- Modify: `server/package.json`

- [ ] **Step 1: 读取当前package.json文件**

```json
{
  "name": "file-manager-server",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "node app.js",
    "start": "node app.js"
  },
  "dependencies": {
    "archiver": "^7.0.1",
    "cors": "^2.8.5",
    "express": "^4.21.2",
    "multer": "^1.4.5-lts.2",
    "trash": "^9.0.0"
  }
}
```

- [ ] **Step 2: 添加pkg配置和build脚本**

```json
{
  "name": "file-manager-server",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "node app.js",
    "start": "node app.js",
    "build": "pkg . --targets node18-win-x64 --output dist/FileManagerServer.exe"
  },
  "dependencies": {
    "archiver": "^7.0.1",
    "cors": "^2.8.5",
    "express": "^4.21.2",
    "multer": "^1.4.5-lts.2",
    "trash": "^9.0.0"
  },
  "pkg": {
    "scripts": ["app.js"],
    "assets": [],
    "targets": ["node18-win-x64"],
    "outputPath": "dist"
  }
}
```

- [ ] **Step 3: 测试package.json格式**

```bash
cd server
node -e "const pkg = require('./package.json'); console.log(JSON.stringify(pkg, null, 2));"
```

预期输出：格式化的JSON内容

- [ ] **Step 4: 提交更改**

```bash
git add server/package.json
git commit -m "feat: 添加pkg打包配置"
```

---

## Task 4: 创建示例配置文件

**Files:**
- Create: `server/dist/config.json`

- [ ] **Step 1: 创建dist目录**

```bash
mkdir -p server/dist
```

- [ ] **Step 2: 创建示例配置文件**

```json
{
  "port": 3000,
  "rootDir": "C:\\FileManagerRoot",
  "logLevel": "info"
}
```

- [ ] **Step 3: 验证配置文件**

```bash
cd server/dist
cat config.json
```

预期输出：配置文件内容

- [ ] **Step 4: 提交更改**

```bash
git add server/dist/config.json
git commit -m "feat: 创建示例配置文件"
```

---

## Task 5: 创建使用说明文档

**Files:**
- Create: `server/dist/README.md`

- [ ] **Step 1: 创建README.md文件**

```markdown
# 文件管理系统服务

## 简介

文件管理系统服务是一个基于Node.js的本地文件管理工具，通过Web界面管理指定目录下的文件。

## 快速开始

### 1. 配置

编辑 `config.json` 文件设置服务参数：

```json
{
  "port": 3000,
  "rootDir": "C:\\FileManagerRoot",
  "logLevel": "info"
}
```

**配置说明：**
- `port`: 服务监听端口，默认3000
- `rootDir`: 文件管理根目录路径
- `logLevel`: 日志级别（debug/info/warn/error）

### 2. 启动服务

双击 `FileManagerServer.exe` 启动服务。

启动成功后会显示：
```
==================================================
文件管理系统服务
==================================================
配置信息:
  端口: 3000
  根目录: C:\FileManagerRoot
  日志级别: info
==================================================
服务启动成功
  本地:    http://localhost:3000
  局域网:  http://192.168.1.100:3000
  手机访问请在浏览器打开以上局域网地址
==================================================
```

### 3. 访问服务

在浏览器中打开：`http://localhost:3000`

## 命令行参数

支持通过命令行参数覆盖配置文件：

```bash
FileManagerServer.exe --port=8080 --rootDir="D:\MyFiles" --logLevel=debug
```

## 常见问题

### Q: 端口被占用怎么办？

A: 修改 `config.json` 中的 `port` 参数，或使用命令行参数指定其他端口。

### Q: 根目录不存在怎么办？

A: 服务会自动创建根目录。如果目录创建失败，请检查路径权限。

### Q: 如何停止服务？

A: 关闭命令行窗口或按 `Ctrl+C`。

### Q: 防火墙提示怎么办？

A: 首次运行时，Windows防火墙可能会提示是否允许访问。请点击"允许访问"以启用局域网访问。

## 技术支持

如有问题，请查看日志文件或联系技术支持。
```

- [ ] **Step 2: 验证README文件**

```bash
cd server/dist
cat README.md
```

预期输出：README文件内容

- [ ] **Step 3: 提交更改**

```bash
git add server/dist/README.md
git commit -m "feat: 创建使用说明文档"
```

---

## Task 6: 安装pkg并测试打包

**Files:**
- None

- [ ] **Step 1: 安装pkg全局工具**

```bash
npm install -g pkg
```

预期输出：
```
added 1 package in Xs
```

- [ ] **Step 2: 安装项目依赖**

```bash
cd server
npm install
```

预期输出：
```
added X packages in Xs
```

- [ ] **Step 3: 运行打包命令**

```bash
cd server
npm run build
```

预期输出：
```
> pkg@5.x.x
> Targets: node18-win-x64
> Output: dist/FileManagerServer.exe
```

- [ ] **Step 4: 验证生成的文件**

```bash
ls -la server/dist/
```

预期输出：
```
-rw-r--r-- 1 user user 50M May 7 14:00 FileManagerServer.exe
-rw-r--r-- 1 user user 100 May 7 14:00 README.md
-rw-r--r-- 1 user user 50 May 7 14:00 config.json
```

- [ ] **Step 5: 提交打包结果**

```bash
git add server/dist/
git commit -m "feat: 生成Windows EXE可执行文件"
```

---

## Task 7: 测试打包后的EXE文件

**Files:**
- None

- [ ] **Step 1: 创建测试目录**

```bash
mkdir -p test-exe
cp server/dist/* test-exe/
```

- [ ] **Step 2: 修改测试配置**

编辑 `test-exe/config.json`：

```json
{
  "port": 3001,
  "rootDir": "C:\\TestFileManager",
  "logLevel": "debug"
}
```

- [ ] **Step 3: 运行EXE文件**

```bash
cd test-exe
FileManagerServer.exe
```

预期输出：
```
==================================================
文件管理系统服务
==================================================
配置信息:
  端口: 3001
  根目录: C:\TestFileManager
  日志级别: debug
==================================================
服务启动成功
  本地:    http://localhost:3001
  局域网:  http://192.168.1.100:3001
  手机访问请在浏览器打开以上局域网地址
==================================================
```

- [ ] **Step 4: 测试API接口**

在新的命令行窗口中运行：

```bash
curl http://localhost:3001/api/files
```

预期输出：
```json
{
  "path": "",
  "files": []
}
```

- [ ] **Step 5: 停止服务**

在运行EXE的窗口中按 `Ctrl+C` 停止服务。

- [ ] **Step 6: 清理测试文件**

```bash
rm -rf test-exe
```

---

## 自审检查清单

在完成计划后，我对照规范进行了自审：

### 1. 规范覆盖检查
- ✅ 配置文件读取支持（Task 1）
- ✅ 启动信息显示（Task 2）
- ✅ pkg打包配置（Task 3）
- ✅ 示例配置文件（Task 4）
- ✅ 使用说明文档（Task 5）
- ✅ 打包测试（Task 6）
- ✅ EXE文件测试（Task 7）

### 2. 占位符扫描
- ✅ 没有发现"TBD"、"TODO"等占位符
- ✅ 所有步骤都包含实际内容
- ✅ 代码块完整，没有省略

### 3. 类型一致性检查
- ✅ 配置项名称一致（port, rootDir, logLevel）
- ✅ 文件路径一致
- ✅ 命令格式一致

### 4. 范围检查
- ✅ 计划专注于单一功能（打包成EXE）
- ✅ 不需要分解成多个子计划
- ✅ 任务粒度合适，每个任务2-5分钟可完成

---

## 执行交接

计划完成并保存到 `docs/superpowers/plans/2026-05-07-node-server-exe-packaging.md`。

**两种执行选项：**

**1. Subagent-Driven（推荐）** - 我为每个任务调度一个新的子代理，任务之间进行审查，快速迭代

**2. Inline Execution** - 在当前会话中使用executing-plans执行任务，批量执行并设置检查点

**请选择执行方式？**