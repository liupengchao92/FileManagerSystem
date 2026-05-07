const fs = require('fs');
const path = require('path');

async function moveToTrash(targetPath) {
  try {
    const trash = (await import('trash')).default;
    await trash([targetPath]);
  } catch (err) {
    if (err.message && (err.message.includes('EBUSY') || err.message.includes('EPERM') || err.message.includes('being used'))) {
      const error = new Error('文件正在被其他程序使用，无法删除');
      error.code = 'FILE_IN_USE';
      throw error;
    }
    throw err;
  }
}

async function rename(targetPath, newName) {
  const dir = path.dirname(targetPath);
  const newPath = path.join(dir, newName);
  await fs.promises.rename(targetPath, newPath);
}

async function createFolder(targetPath) {
  await fs.promises.mkdir(targetPath, { recursive: true });
}

async function checkDiskSpace(targetPath) {
  const { promises: dns } = require('fs');
  try {
    const stats = await fs.promises.statfs(targetPath);
    if (stats.bfree === 0) {
      const err = new Error('磁盘空间不足');
      err.code = 'DISK_FULL';
      throw err;
    }
  } catch (err) {
    if (err.code === 'DISK_FULL') throw err;
  }
}

module.exports = { moveToTrash, rename, createFolder, checkDiskSpace };
