import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 120000, // 2 min — model inference can be slow on free tier
})

export const classifyDocument = (file, onProgress) => {
  const formData = new FormData()
  formData.append('file', file)
  return api.post('/classify', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (e) => {
      if (onProgress && e.total) {
        onProgress(Math.round((e.loaded * 100) / e.total))
      }
    },
  })
}

export const getHistory = (skip = 0, limit = 20) =>
  api.get('/history', { params: { skip, limit } })

export const deleteRecord = (id) => api.delete(`/history/${id}`)

export const healthCheck = () => api.get('/health')

export default api
