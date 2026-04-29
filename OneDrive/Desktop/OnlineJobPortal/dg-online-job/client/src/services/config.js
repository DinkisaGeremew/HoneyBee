export const API_BASE = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000'

export const mediaUrl = (path) => path ? `${API_BASE}${path}` : ''
