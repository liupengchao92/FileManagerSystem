const fs = require('fs');
const path = require('path');

async function scanDirectory(dirPath) {
  const entries = await fs.promises.readdir(dirPath, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue;

    const fullPath = path.join(dirPath, entry.name);
    let stat;
    try {
      stat = await fs.promises.stat(fullPath);
    } catch {
      continue;
    }

    files.push({
      name: entry.name,
      type: entry.isDirectory() ? 'dir' : 'file',
      size: stat.size,
      mtime: stat.mtime.toISOString(),
    });
  }

  files.sort((a, b) => {
    if (a.type !== b.type) return a.type === 'dir' ? -1 : 1;
    return a.name.localeCompare(b.name);
  });

  return files;
}

async function scanAllFilesRecursive(dirPath, relativePath = '') {
  const entries = await fs.promises.readdir(dirPath, { withFileTypes: true });
  let results = [];

  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue;

    const fullPath = path.join(dirPath, entry.name);
    const relPath = relativePath ? `${relativePath}/${entry.name}` : entry.name;

    if (entry.isDirectory()) {
      const sub = await scanAllFilesRecursive(fullPath, relPath);
      results = results.concat(sub);
    } else {
      let stat;
      try {
        stat = await fs.promises.stat(fullPath);
      } catch {
        continue;
      }
      results.push({
        name: entry.name,
        type: 'file',
        size: stat.size,
        mtime: stat.mtime.toISOString(),
        relativePath: relPath.split(path.sep).join('/'),
      });
    }
  }
  return results;
}

module.exports = { scanDirectory, scanAllFilesRecursive };
