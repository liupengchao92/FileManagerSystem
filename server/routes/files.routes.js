const express = require('express');
const router = express.Router();
const fs = require('fs');
const { validatePath } = require('../middleware/security');
const { scanDirectory, scanAllFilesRecursive } = require('../services/fileScanner');

router.get('/', validatePath, async (req, res, next) => {
  try {
    const dirPath = req.safePath;
    if (!fs.existsSync(dirPath)) {
      const err = new Error('目录不存在');
      err.code = 'DIR_NOT_FOUND';
      throw err;
    }
    const stats = await fs.promises.stat(dirPath);
    if (!stats.isDirectory()) {
      const err = new Error('路径不是一个目录');
      err.code = 'DIR_NOT_FOUND';
      throw err;
    }
    let files;
    if (req.query.recursive === 'true') {
      files = await scanAllFilesRecursive(dirPath);
    } else {
      files = await scanDirectory(dirPath);
    }
    res.json({ path: req.safeRelativePath, files });
  } catch (err) {
    next(err);
  }
});

router.get('/info', validatePath, async (req, res, next) => {
  try {
    const targetPath = req.safePath;
    if (!fs.existsSync(targetPath)) {
      const err = new Error('文件或目录不存在');
      err.code = 'DIR_NOT_FOUND';
      throw err;
    }
    const stat = await fs.promises.stat(targetPath);
    res.json({
      name: req.query.path || '/',
      type: stat.isDirectory() ? 'dir' : 'file',
      size: stat.size,
      mtime: stat.mtime.toISOString(),
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
