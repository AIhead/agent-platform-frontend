import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { authApi } from '../lib/api'
import { useAuthStore } from '../stores/authStore'
import { Bot } from 'lucide-react'

export default function LoginPage() {
  const [account, setAccount] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [isRegister, setIsRegister] = useState(false)
  const navigate = useNavigate()
  const setAuth = useAuthStore((s) => s.setAuth)

  const handleSubmit = async () => {
    if (account.length < 3) { setError('账号最少 3 位'); return }
    if (password.length < 6) { setError('密码最少 6 位'); return }
    setLoading(true); setError('')
    try {
      const fn = isRegister ? authApi.register : authApi.login
      const res = await fn(account, password)
      setAuth(res.token, res.user)
      navigate('/', { replace: true })
    } catch (e: any) { setError(e.message || '操作失败') } finally { setLoading(false) }
  }

  return (
    <div className="flex justify-center min-h-screen bg-gray-50">
      <div className="w-full max-w-md bg-white flex flex-col">
        <div className="flex-1 flex flex-col items-center justify-center px-8 -mt-16">
          <div className="w-16 h-16 rounded-2xl bg-primary-500 flex items-center justify-center mb-4 shadow-lg shadow-primary-200">
            <Bot className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-xl font-bold text-gray-900 mb-1">AI 智能体平台</h1>
          <p className="text-sm text-gray-400 mb-8">{isRegister ? '创建账号开始使用' : '登录你的账号'}</p>

          <div className="w-full space-y-4">
            <input type="text" value={account} onChange={(e) => setAccount(e.target.value)}
              placeholder="请输入账号" className="w-full px-4 py-3 text-sm bg-gray-50 rounded-xl border-0 outline-none focus:ring-2 focus:ring-primary-300" />
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
              placeholder="请输入密码" className="w-full px-4 py-3 text-sm bg-gray-50 rounded-xl border-0 outline-none focus:ring-2 focus:ring-primary-300" />

            {error && <div className="text-sm text-red-500 bg-red-50 px-4 py-2 rounded-xl">{error}</div>}

            <button onClick={handleSubmit} disabled={loading}
              className="w-full py-3 bg-primary-500 hover:bg-primary-600 disabled:opacity-50 text-white font-medium rounded-xl text-sm transition-colors">
              {loading ? '处理中...' : isRegister ? '注册' : '登录'}
            </button>

            <button onClick={() => { setIsRegister(!isRegister); setError('') }}
              className="w-full text-sm text-gray-400 hover:text-primary-500">
              {isRegister ? '已有账号？去登录' : '没有账号？去注册'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
