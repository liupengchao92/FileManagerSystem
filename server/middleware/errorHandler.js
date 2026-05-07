function errorHandler(err, req, res, next) {
  console.error('[Error]', err.message || err);

  if (err.code === 'PATH_TRAVERSAL') {
    return res.status(400).json({ code: 'PATH_TRAVERSAL', message: '路径越权访问被拒绝' });
  }
  if (err.code === 'DIR_NOT_FOUND') {
    return res.status(404).json({ code: 'DIR_NOT_FOUND', message: err.message || '目录不存在' });
  }
  if (err.code === 'FILE_IN_USE') {
    return res.status(409).json({ code: 'FILE_IN_USE', message: '文件正在被其他程序使用，无法删除' });
  }
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({ code: 'FILE_TOO_LARGE', message: '文件超过大小限制' });
  }
  if (err.code === 'DISK_FULL') {
    return res.status(507).json({ code: 'DISK_FULL', message: '磁盘空间不足' });
  }

  res.status(err.status || 500).json({
    code: err.code || 'INTERNAL_ERROR',
    message: err.message || '服务器内部错误',
  });
}

module.exports = errorHandler;
