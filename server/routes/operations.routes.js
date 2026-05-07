const express = require('express');
const router = express.Router();
const fs = require('fs');
const { validatePath } = require('../middleware/security');
const { moveToTrash, rename, createFolder } = require('../services/fileOperation');

router.delete('/files', validatePath, async (req, res, next) => {
  try {
    const targetPath = req.safePath;
    if (!fs.existsSync(targetPath)) {
      return res.status(404).json({ code: 'DIR_NOT_FOUND', message: '文件或目录不存在' });
    }
    await moveToTrash(targetPath);
    res.json({ message: '删除成功' });
  } catch (err) {
    next(err);
  }
});

router.post('/files/rename', validatePath, async (req, res, next) => {
  try {
    const targetPath = req.safePath;
    const { newName } = req.body;
    if (!newName || newName.trim() === '') {
      return res.status(400).json({ code: 'INVALID_NAME', message: '名称不能为空' });
    }
    if (!fs.existsSync(targetPath)) {
      return res.status(404).json({ code: 'DIR_NOT_FOUND', message: '文件或目录不存在' });
    }
    await rename(targetPath, newName.trim());
    res.json({ message: '重命名成功' });
  } catch (err) {
    next(err);
  }
});

router.post('/files/mkdir', validatePath, async (req, res, next) => {
  try {
    const parentPath = req.safePath;
    const { name } = req.body;
    if (!name || name.trim() === '') {
      return res.status(400).json({ code: 'INVALID_NAME', message: '文件夹名称不能为空' });
    }
    const targetPath = require('path').join(parentPath, name.trim());
    await createFolder(targetPath);
    res.json({ message: '创建成功' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
