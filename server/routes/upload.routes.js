const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const config = require('../config');
const { resolveSafePath } = require('../services/pathValidator');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const targetDir = resolveSafePath(req.body.path || '');
    if (!fs.existsSync(targetDir)) {
      return cb(new Error('目标目录不存在'));
    }
    cb(null, targetDir);
  },
  filename: (req, file, cb) => {
    const originalName = Buffer.from(file.originalname, 'latin1').toString('utf8');
    const strategy = req.body.strategy || 'overwrite';
    const targetDir = resolveSafePath(req.body.path || '');
    const targetPath = path.join(targetDir, originalName);

    if (strategy === 'overwrite' && fs.existsSync(targetPath)) {
      fs.unlinkSync(targetPath);
    }

    cb(null, originalName);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: config.MAX_FILE_SIZE },
  fileFilter: (req, file, cb) => {
    cb(null, true);
  },
});

router.post('/', (req, res, next) => {
  upload.array('files', 100)(req, res, (err) => {
    if (err) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(413).json({ code: 'FILE_TOO_LARGE', message: '文件超过大小限制' });
      }
      return next(err);
    }
    const files = req.files.map((f) => ({
      name: f.filename,
      size: f.size,
    }));
    res.json({ message: '上传成功', files });
  });
});

module.exports = router;
