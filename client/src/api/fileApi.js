import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

export function getFiles(path = '') {
  return api.get('/files', { params: { path } }).then(r => r.data)
}

export function getFileInfo(path) {
  return api.get('/files/info', { params: { path } }).then(r => r.data)
}

export function uploadFiles(path, files, strategy = 'overwrite', onProgress) {
  const form = new FormData()
  form.append('path', path)
  form.append('strategy', strategy)
  files.forEach(f => form.append('files', f))
  return api.post('/upload', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress(e) {
      if (onProgress && e.total) onProgress(Math.round((e.loaded / e.total) * 100))
    },
  }).then(r => r.data)
}

export function deleteFile(path) {
  return api.delete('/files', { data: { path } }).then(r => r.data)
}

export function renameFile(path, newName) {
  return api.post('/files/rename', { path, newName }).then(r => r.data)
}

export function createFolder(path, name) {
  return api.post('/files/mkdir', { path, name }).then(r => r.data)
}

function triggerDownload(blob, fileName) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = fileName
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

function getDispositionFilename(resp, fallback) {
  const disposition = resp.headers.get('Content-Disposition')
  const match = disposition?.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/)
  return match ? match[1].replace(/['"]/g, '') : fallback
}

export async function downloadFile(sourcePath) {
  const resp = await fetch('/api/download', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ path: sourcePath }),
  })

  if (!resp.ok) {
    const errBody = await resp.json().catch(() => null)
    throw new Error(errBody?.error || errBody?.message || `服务器错误 (${resp.status})`)
  }

  const blob = await resp.blob()
  const fileName = getDispositionFilename(resp, sourcePath.split('/').pop() || 'download')
  triggerDownload(blob, fileName)
}

export async function batchDownload(paths) {
  const resp = await fetch('/api/download/batch', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ paths }),
  })

  if (!resp.ok) {
    const errBody = await resp.json().catch(() => null)
    throw new Error(errBody?.error || errBody?.message || `服务器错误 (${resp.status})`)
  }

  const { downloadId } = await resp.json()

  const fileResp = await fetch(`/api/download/batch/${encodeURIComponent(downloadId)}`)

  if (!fileResp.ok) {
    const errBody = await fileResp.json().catch(() => null)
    throw new Error(errBody?.error || errBody?.message || `服务器错误 (${fileResp.status})`)
  }

  const blob = await fileResp.blob()
  triggerDownload(blob, 'download.zip')
}
