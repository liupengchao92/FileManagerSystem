const path = require('path');
const config = require('../config');

function validatePath(req, res, next) {
  const rawPath = req.query.path || req.body.path || '';
  const safePath = path.resolve(config.ROOT_DIR, rawPath);

  if (!safePath.startsWith(config.ROOT_DIR)) {
    return res.status(400).json({ code: 'PATH_TRAVERSAL', message: '路径越权访问被拒绝' });
  }

  req.safePath = safePath;
  req.safeRelativePath = path.relative(config.ROOT_DIR, safePath).split(path.sep).join('/');
  next();
}

module.exports = { validatePath };
