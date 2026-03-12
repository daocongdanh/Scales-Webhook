const path = require('path');
const fs = require('fs');
const chokidar = require('chokidar');

const IMAGE_EXT = ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp'];

let fileWatcher = null;
let folderWatcher = null;
let lastFileLine = null;
let lastNewImagePath = null;
let onTriggerCallback = null;

function isImageFile(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  return IMAGE_EXT.includes(ext);
}

function readLastLine(filePath) {
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    const lines = content.split(/\r?\n/).filter(Boolean);
    return lines.length ? lines[lines.length - 1] : '';
  } catch (e) {
    return '';
  }
}

function fireIfBothReady() {
  if (lastFileLine === null || lastNewImagePath === null) return;
  const scaleDataStr = lastFileLine;
  const imagePath = lastNewImagePath;
  lastFileLine = null;
  lastNewImagePath = null;
  if (onTriggerCallback) onTriggerCallback(scaleDataStr, imagePath);
}

/**
 * Bắt đầu lắng nghe file và folder. Khi vừa có dòng cuối file + ảnh mới thì gọi onTrigger(scaleDataStr, imagePath).
 * @param {string} normFile - Đường dẫn file (đã normalize)
 * @param {string} normFolder - Đường dẫn folder (đã normalize)
 * @param {function(string, string): void} onTrigger - (scaleDataStr, imagePath) khi đủ cả hai
 */
function startWatching(normFile, normFolder, onTrigger) {
  stopWatching();
  onTriggerCallback = onTrigger;

  fileWatcher = chokidar.watch(normFile, { ignoreInitial: true });
  fileWatcher.on('change', () => {
    lastFileLine = readLastLine(normFile);
    fireIfBothReady();
  });

  folderWatcher = chokidar.watch(normFolder, { ignoreInitial: true, depth: 0 });
  folderWatcher.on('add', (p) => {
    if (isImageFile(p)) {
      lastNewImagePath = p;
      fireIfBothReady();
    }
  });
}

function stopWatching() {
  if (fileWatcher) {
    fileWatcher.close();
    fileWatcher = null;
  }
  if (folderWatcher) {
    folderWatcher.close();
    folderWatcher = null;
  }
  lastFileLine = null;
  lastNewImagePath = null;
  onTriggerCallback = null;
}

module.exports = {
  startWatching,
  stopWatching,
  readLastLine,
  isImageFile,
};
