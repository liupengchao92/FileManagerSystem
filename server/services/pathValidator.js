const path = require('path');
const config = require('../config');

function resolveSafePath(inputPath) {
  const resolved = path.resolve(config.ROOT_DIR, inputPath || '');
  if (!resolved.startsWith(config.ROOT_DIR)) {
    const err = new Error('路径越权访问被拒绝');
    err.code = 'PATH_TRAVERSAL';
    throw err;
  }
  return resolved;
}

function toRelative(absolutePath) {
  return path.relative(config.ROOT_DIR, absolutePath);
}

module.exports = { resolveSafePath, toRelative };
