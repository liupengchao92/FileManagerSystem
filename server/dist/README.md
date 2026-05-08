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
  "tempDir": "C:\\FileManagerRoot\\temp_downloads",
  "clientDistDir": "client-dist",
  "logLevel": "info"
}
```

**配置说明：**
- `port`: 服务监听端口，默认3000
- `rootDir`: 文件管理根目录路径
- `tempDir`: 临时文件目录路径，用于批量下载时的ZIP压缩文件，默认为EXE同目录下的temp_downloads
- `clientDistDir`: 客户端静态文件目录路径，默认为EXE同目录下的client-dist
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
  客户端目录: C:\FileManagerServer\client-dist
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

## 打包说明

### 客户端构建

1. 进入client目录：
   ```bash
   cd client
   ```

2. 安装依赖：
   ```bash
   npm install
   ```

3. 构建客户端：
   ```bash
   npm run build
   ```

4. 复制构建结果到server目录：
   ```bash
   # Windows
   xcopy /E /I dist ..\server\client-dist
   
   # Linux/Mac
   cp -r dist ../server/client-dist
   ```

### 服务端打包

1. 进入server目录：
   ```bash
   cd server
   ```

2. 安装依赖：
   ```bash
   npm install
   ```

3. 安装pkg（如果未安装）：
   ```bash
   npm install -g pkg
   ```

4. 打包服务端：
   ```bash
   npm run build
   ```

5. 复制客户端静态文件到dist目录：
   ```bash
   # Windows
   xcopy /E /I client-dist dist\client-dist
   
   # Linux/Mac
   cp -r client-dist dist/client-dist
   ```

6. 打包完成后，在server/dist目录中会生成：
   - `FileManagerServer.exe` - 服务端程序
   - `client-dist/` - 客户端静态文件
   - `config.json` - 配置文件
   - `README.md` - 使用说明

### 部署

1. 将server/dist目录中的所有文件复制到目标机器
2. 根据需要修改config.json配置
3. 双击FileManagerServer.exe启动服务
4. 在浏览器中访问http://localhost:3000