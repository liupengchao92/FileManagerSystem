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

// 静态文件服务
app.use(express.static(config.CLIENT_DIST_DIR));

app.use('/api/files', filesRouter);
app.use('/api/upload', uploadRouter);
app.use('/api', operationsRouter);
app.use('/api/download', downloadRouter);

// SPA路由处理：所有非API请求返回index.html
app.get('*', (req, res) => {
  if (!req.path.startsWith('/api')) {
    res.sendFile(path.join(config.CLIENT_DIST_DIR, 'index.html'));
  }
});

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
  console.log(`  客户端目录: ${config.CLIENT_DIST_DIR}`);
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
