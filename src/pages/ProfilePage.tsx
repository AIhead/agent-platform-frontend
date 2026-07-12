import { useState, useEffect } from 'react'
import { useAuthStore } from '../stores/authStore'
import { knowledgeApi, memberApi } from '../lib/api'
import { User, LogOut, ChevronRight, Shield, FileText } from 'lucide-react'

export default function ProfilePage() {
  const { user, logout } = useAuthStore()
  const [docCount, setDocCount] = useState(0)
  const [member, setMember] = useState<any>(null)

  useEffect(() => {
    knowledgeApi.list().then((res: any) => setDocCount((res.list || []).length)).catch(() => {})
    memberApi.status().then(setMember).catch(() => {})
  }, [])

  const menuItems = [
    { icon: FileText, label: '我的知识库', desc: `${docCount} 个文档`, href: '/knowledge' },
    { icon: Shield, label: '会员状态', desc: member?.isMember ? `到期: ${member.memberExpireAt ? new Date(member.memberExpireAt).toLocaleDateString() : '-'}` : '未开通', href: null },
    { icon: Shield, label: '隐私政策', desc: '数据安全保护', href: null },
  ]

  return (
    <div className="px-4 py-4 space-y-4">
      <div className="flex items-center gap-4 px-4 py-6 bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl">
        {user?.avatar ? <img src={user.avatar} className="w-14 h-14 rounded-full object-cover" alt="头像" />
          : <div className="w-14 h-14 rounded-full bg-primary-100 flex items-center justify-center"><User className="w-6 h-6 text-primary-500" /></div>}
        <div className="flex-1">
          <div className="text-base font-semibold text-gray-900">{user?.nickname || '用户'}</div>
          <div className="text-xs text-gray-400 mt-0.5">{user?.account || ''}</div>
        </div>
      </div>

      <div className="bg-gray-50 rounded-2xl overflow-hidden divide-y divide-gray-100">
        {menuItems.map((item) => (
          <div key={item.label} onClick={() => item.href && (window.location.href = item.href)}
            className={`flex items-center gap-3 px-4 py-3.5 ${item.href ? 'cursor-pointer active:bg-gray-100' : ''}`}>
            <item.icon className="w-5 h-5 text-gray-500" />
            <div className="flex-1">
              <div className="text-sm text-gray-800">{item.label}</div>
              <div className="text-xs text-gray-400">{item.desc}</div>
            </div>
            {item.href && <ChevronRight className="w-4 h-4 text-gray-300" />}
          </div>
        ))}
        <button onClick={logout} className="w-full flex items-center gap-3 px-4 py-3.5 active:bg-gray-100 transition-colors">
          <LogOut className="w-5 h-5 text-red-400" />
          <span className="text-sm text-red-500">退出登录</span>
        </button>
      </div>
    </div>
  )
}
