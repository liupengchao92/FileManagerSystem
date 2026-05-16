const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const archiver = require('archiver');
const { pipeline } = require('stream/promises');
const { validatePath } = require('../middleware/security');
const config = require('../config');
const { resolveSafePath } = require('../services/pathValidator');

async function countFilesInDir(dirPath) {
  let count = 0;
  const entries = await fs.promises.readdir(dirPath, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue;
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      count += await countFilesInDir(fullPath);
    } else {
      count++;
    }
  }
  return count;
}

async function addToArchive(src, zipPath, archive) {
  const stat = await fs.promises.stat(src);
  if (stat.isFile()) {
    const name = zipPath.split(path.sep).join('/');
    archive.file(src, { name });
  } else {
    const entries = await fs.promises.readdir(src, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.name.startsWith('.')) continue;
      await addToArchive(
        path.join(src, entry.name),
        path.join(zipPath, entry.name),
        archive
      );
    }
  }
}

router.post('/', validatePath, async (req, res, next) => {
  try {
    const sourcePath = req.safePath;

    if (!fs.existsSync(sourcePath)) {
      return res.status(404).json({ code: 'FILE_NOT_FOUND', message: '源文件不存在' });
    }

    const stat = await fs.promises.stat(sourcePath);
    if (!stat.isFile()) {
      return res.status(400).json({ code: 'NOT_A_FILE', message: '只能下载文件' });
    }

    res.setHeader('Content-Type', 'application/octet-stream');
    res.setHeader('Content-Length', stat.size);
    
    const basename = path.basename(sourcePath);
    const asciiFallback = basename.replace(/[^\x20-\x7E]/g, '_');
    const encodedName = encodeURIComponent(basename);
    res.setHeader('Content-Disposition', `attachment; filename="${asciiFallback}"; filename*=UTF-8''${encodedName}`);
    
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('X-Accel-Buffering', 'no');

    const readStream = fs.createReadStream(sourcePath, { highWaterMark: 64 * 1024 });
    await pipeline(readStream, res);
  } catch (err) {
    if (err.code === 'ENOSPC') {
      if (!res.headersSent) return res.status(507).json({ error: '磁盘空间不足' });
    } else {
      if (!res.headersSent) return res.status(500).json({ error: err.message });
    }
    if (res.writable) res.end();
  }
});

router.get('/file', validatePath, async (req, res, next) => {
  try {
    const sourcePath = req.safePath;

    if (!fs.existsSync(sourcePath)) {
      return res.status(404).json({ code: 'FILE_NOT_FOUND', message: '源文件不存在' });
    }

    const stat = await fs.promises.stat(sourcePath);
    if (!stat.isFile()) {
      return res.status(400).json({ code: 'NOT_A_FILE', message: '只能下载文件' });
    }

    res.setHeader('Content-Type', 'application/octet-stream');
    res.setHeader('Content-Length', stat.size);
    
    const basename = path.basename(sourcePath);
    const asciiFallback = basename.replace(/[^\x20-\x7E]/g, '_');
    const encodedName = encodeURIComponent(basename);
    res.setHeader('Content-Disposition', `attachment; filename="${asciiFallback}"; filename*=UTF-8''${encodedName}`);
    
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('X-Accel-Buffering', 'no');

    const readStream = fs.createReadStream(sourcePath, { highWaterMark: 64 * 1024 });
    await pipeline(readStream, res);
  } catch (err) {
    if (err.code === 'ENOSPC') {
      if (!res.headersSent) return res.status(507).json({ error: '磁盘空间不足' });
    } else {
      if (!res.headersSent) return res.status(500).json({ error: err.message });
    }
    if (res.writable) res.end();
  }
});

router.post('/batch', async (req, res, next) => {
  let outputPath;
  try {
    const { paths } = req.body;

    if (!paths || !Array.isArray(paths) || paths.length === 0) {
      return res.status(400).json({ code: 'INVALID_PATHS', message: '请选择至少一个文件或文件夹' });
    }

    const safePaths = paths.map((p) => resolveSafePath(p));

    let totalFiles = 0;
    for (const sp of safePaths) {
      const stat = await fs.promises.stat(sp);
      if (stat.isDirectory()) {
        totalFiles += await countFilesInDir(sp);
      } else if (stat.isFile()) {
        totalFiles++;
      }
    }

    if (totalFiles === 0) {
      return res.status(400).json({ code: 'NO_FILES', message: '所选项目中无文件可复制' });
    }

    const tempDir = config.TEMP_DIR;
    await fs.promises.mkdir(tempDir, { recursive: true });

    const random = crypto.randomBytes(8).toString('hex');
    const filename = `batch_${Date.now()}_${random}.zip`;
    outputPath = path.join(tempDir, filename);

    const archive = archiver('zip', { zlib: { level: 1 } });
    const outputStream = fs.createWriteStream(outputPath);

    const archiveFinished = new Promise((resolve, reject) => {
      archive.on('error', reject);
      outputStream.on('finish', resolve);
      outputStream.on('error', reject);
    });

    archive.pipe(outputStream);

    for (const sp of safePaths) {
      const baseName = path.basename(sp);
      const stat = await fs.promises.stat(sp);
      if (stat.isDirectory()) {
        await addToArchive(sp, baseName, archive);
      } else {
        const name = baseName.split(path.sep).join('/');
        archive.file(sp, { name });
      }
    }

    await archive.finalize();
    await archiveFinished;

    res.json({ downloadId: filename });
  } catch (err) {
    if (outputPath) {
      try { await fs.promises.unlink(outputPath); } catch (e) { }
    }
    if (err.code === 'PATH_TRAVERSAL') {
      if (!res.headersSent) return res.status(400).json({ code: 'PATH_TRAVERSAL', message: '路径越权访问被拒绝' });
    }
    if (err.code === 'ENOSPC') {
      if (!res.headersSent) return res.status(507).json({ error: '磁盘空间不足' });
    } else {
      if (!res.headersSent) return res.status(500).json({ error: err.message });
    }
    if (res.writable) res.end();
  }
});

router.get('/batch', async (req, res, next) => {
  let outputPath;
  try {
    const paths = JSON.parse(decodeURIComponent(req.query.paths));

    if (!Array.isArray(paths) || paths.length === 0) {
      return res.status(400).json({ code: 'INVALID_PATHS', message: '请选择至少一个文件或文件夹' });
    }

    const safePaths = paths.map((p) => resolveSafePath(p));

    let totalFiles = 0;
    for (const sp of safePaths) {
      const stat = await fs.promises.stat(sp);
      if (stat.isDirectory()) {
        totalFiles += await countFilesInDir(sp);
      } else if (stat.isFile()) {
        totalFiles++;
      }
    }

    if (totalFiles === 0) {
      return res.status(400).json({ code: 'NO_FILES', message: '所选项目中无文件可复制' });
    }

    const tempDir = config.TEMP_DIR;
    await fs.promises.mkdir(tempDir, { recursive: true });

    const random = crypto.randomBytes(8).toString('hex');
    const filename = `batch_${Date.now()}_${random}.zip`;
    outputPath = path.join(tempDir, filename);

    const archive = archiver('zip', { zlib: { level: 1 } });
    const outputStream = fs.createWriteStream(outputPath);

    const archiveFinished = new Promise((resolve, reject) => {
      archive.on('error', reject);
      outputStream.on('finish', resolve);
      outputStream.on('error', reject);
    });

    archive.pipe(outputStream);

    for (const sp of safePaths) {
      const baseName = path.basename(sp);
      const stat = await fs.promises.stat(sp);
      if (stat.isDirectory()) {
        await addToArchive(sp, baseName, archive);
      } else {
        const name = baseName.split(path.sep).join('/');
        archive.file(sp, { name });
      }
    }

    await archive.finalize();
    await archiveFinished;

    const stat = await fs.promises.stat(outputPath);

    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', 'attachment; filename="download.zip"');
    res.setHeader('Content-Length', stat.size);
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('X-Accel-Buffering', 'no');

    const readStream = fs.createReadStream(outputPath);
    await pipeline(readStream, res);
  } catch (err) {
    if (err.code === 'PATH_TRAVERSAL') {
      if (!res.headersSent) return res.status(400).json({ code: 'PATH_TRAVERSAL', message: '路径越权访问被拒绝' });
    } else if (err.code === 'ENOSPC') {
      if (!res.headersSent) return res.status(507).json({ error: '磁盘空间不足' });
    } else {
      if (!res.headersSent) return res.status(500).json({ error: err.message });
    }
    if (res.writable) res.end();
  } finally {
    if (outputPath) {
      try { await fs.promises.unlink(outputPath); } catch (e) { }
    }
  }
});

router.get('/batch/:downloadId', async (req, res, next) => {
  let filePath;
  try {
    const { downloadId } = req.params;
    filePath = path.resolve(config.TEMP_DIR, downloadId);

    if (!filePath.startsWith(config.TEMP_DIR)) {
      return res.status(400).json({ code: 'PATH_TRAVERSAL', message: '路径越权访问被拒绝' });
    }

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ code: 'FILE_NOT_FOUND', message: '文件不存在或已过期' });
    }

    const stat = await fs.promises.stat(filePath);

    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Length', stat.size);
    res.setHeader('Content-Disposition', 'attachment; filename="download.zip"');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('X-Accel-Buffering', 'no');

    const readStream = fs.createReadStream(filePath);
    await pipeline(readStream, res);
  } catch (err) {
    if (!res.headersSent) {
      return res.status(500).json({ error: err.message });
    }
    if (res.writable) res.end();
  } finally {
    if (filePath) {
      try { await fs.promises.unlink(filePath); } catch (e) { }
    }
  }
});

const CLEANUP_INTERVAL = 5 * 60 * 1000;
const MAX_FILE_AGE = 60 * 60 * 1000;

async function cleanupOldTempFiles() {
  try {
    const dir = config.TEMP_DIR;
    try {
      await fs.promises.access(dir);
    } catch {
      return;
    }

    const files = await fs.promises.readdir(dir);
    const now = Date.now();

    for (const file of files) {
      const filePath = path.join(dir, file);
      try {
        const stat = await fs.promises.stat(filePath);
        if (now - stat.mtimeMs > MAX_FILE_AGE) {
          await fs.promises.unlink(filePath);
          console.log(`Cleaned up temp file: ${file}`);
        }
      } catch (e) {
      }
    }
  } catch (e) {
    console.error('Temp file cleanup error:', e.message);
  }
}

cleanupOldTempFiles();
setInterval(cleanupOldTempFiles, CLEANUP_INTERVAL);

module.exports = router;
