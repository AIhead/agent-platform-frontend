import { useAuthStore } from '../stores/authStore'

const BASE = '/api'

// Auto-unwrap {code, msg, data} response from backend
async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const token = useAuthStore.getState().token
  const isGet = !options.method || options.method === 'GET'
  const headers: Record<string, string> = { ...(options.headers as Record<string, string> || {}) }
  if (!isGet) headers['Content-Type'] = 'application/json'
  if (token) headers['Authorization'] = `Bearer ${token}`

  const res = await fetch(`${BASE}${url}`, { ...options, headers })
  const body = await res.json().catch(() => ({}))
  const code = body.code

  if (code === 40101 || code === 40102) {
    useAuthStore.getState().logout()
    window.location.href = '/login'
    throw new Error(body.msg || '未登录')
  }
  if (code !== 0) throw new Error(body.msg || `Error ${code}`)

  return body.data as T
}

// Auth
export const authApi = {
  register: (account: string, password: string) =>
    request<{ token: string; user: any }>('/auth/register', {
      method: 'POST', body: JSON.stringify({ account, password }),
    }),
  login: (account: string, password: string) =>
    request<{ token: string; user: any }>('/auth/login', {
      method: 'POST', body: JSON.stringify({ account, password }),
    }),
  me: () => request<any>('/auth/me'),
}

// Agents
export const agentsApi = {
  list: () => request<{ list: any[] }>('/agents'),
  get: (id: string) => request<any>(`/agents/${id}`),
  config: (id: string) => request<any>(`/agents/${id}/config`),
}

// Conversations
export const chatApi = {
  createConversation: (agentId: string) =>
    request<any>('/conversations', { method: 'POST', body: JSON.stringify({ agentId }) }),
  listConversations: (agentId?: string) => {
    const query = agentId ? `?agentId=${encodeURIComponent(agentId)}` : ''
    return request<{ list: any[] }>(`/conversations${query}`)
  },
  getConversation: (id: string) => request<any>(`/conversations/${id}`),
  // SSE streaming
  stream: (agentId: string, params: Record<string, any>, content: string, conversationId?: string, signal?: AbortSignal): Promise<Response> => {
    const token = useAuthStore.getState().token
    return fetch(`${BASE}/chat/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ agentId, conversationId, content, params }),
      signal,
    })
  },
}

// Knowledge
export const knowledgeApi = {
  list: () => request<{ list: any[] }>('/knowledge'),
  upload: async (file: File) => {
    const token = useAuthStore.getState().token
    const formData = new FormData(); formData.append('file', file)
    const res = await fetch(`${BASE}/knowledge/upload`, { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: formData })
    const body = await res.json().catch(() => ({}))
    if (body.code !== 0) throw new Error(body.msg || 'Upload failed')
    return body.data
  },
  delete: (id: string) => request<any>(`/knowledge/${id}`, { method: 'DELETE' }),
  search: (keyword: string) => request<any>(`/knowledge/search?keyword=${encodeURIComponent(keyword)}`, { method: 'POST' }),
  batchDelete: (ids: string[]) => request<any>(`/knowledge/batch-delete?${ids.map((id) => `ids=${id}`).join('&')}`, { method: 'POST' }),
}

// Member
export const memberApi = {
  status: () => request<{ isMember: boolean; memberExpireAt: number | null }>('/member/status'),
}

// Prompts
export const promptsApi = {
  templates: (category?: string) =>
    request<any>(`/prompts/templates${category ? `?category=${encodeURIComponent(category)}` : ''}`),
}

// User
export const userApi = {
  profile: () => request<any>('/user/profile'),
}
