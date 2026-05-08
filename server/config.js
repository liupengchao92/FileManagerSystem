const path = require('path');
const fs = require('fs');

// 获取基础目录（打包后为EXE所在目录，开发时为当前目录）
const BASE_DIR = process.pkg 
  ? path.dirname(process.execPath)
  : path.resolve(__dirname, '..');

// 默认配置
const defaultConfig = {
  ROOT_DIR: path.join(BASE_DIR, 'file-manager-root'),
  PORT: 3000,
  MAX_FILE_SIZE: 2 * 1024 * 1024 * 1024,
  TEMP_DIR: path.join(BASE_DIR, 'temp_downloads'),
  CLIENT_DIST_DIR: path.join(BASE_DIR, 'client-dist'),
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
    TEMP_DIR: fileConfig.tempDir 
      ? path.resolve(fileConfig.tempDir) 
      : defaultConfig.TEMP_DIR,
    CLIENT_DIST_DIR: fileConfig.clientDistDir 
      ? path.resolve(fileConfig.clientDistDir) 
      : defaultConfig.CLIENT_DIST_DIR,
    LOG_LEVEL: fileConfig.logLevel || defaultConfig.LOG_LEVEL
  };
}

const config = mergeConfig();

// 确保TEMP_DIR目录存在
if (!fs.existsSync(config.TEMP_DIR)) {
  try {
    fs.mkdirSync(config.TEMP_DIR, { recursive: true });
    console.log(`创建临时目录: ${config.TEMP_DIR}`);
  } catch (error) {
    console.warn(`创建临时目录失败: ${error.message}`);
  }
}

module.exports = config;
