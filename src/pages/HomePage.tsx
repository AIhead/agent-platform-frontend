import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { agentsApi } from '../lib/api'
import { getAgentIcon } from '../lib/utils'
import { Sparkles, ChevronRight } from 'lucide-react'

interface Agent {
  id: string; title: string; subtitle: string; group: string
  iconUrl: string; greeting: string; desc: string; suggests: { id: string; text: string }[]
}

export default function HomePage() {
  const [groups, setGroups] = useState<[string, Agent[]][]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    agentsApi.list().then((res) => {
      const map = new Map<string, Agent[]>()
      res.list.forEach((a: Agent) => {
        const list = map.get(a.group) || []
        list.push(a)
        map.set(a.group, list)
      })
      setGroups(Array.from(map.entries()))
    }).catch(() => {}).finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="flex items-center justify-center py-20">
      <div className="w-6 h-6 border-2 border-primary-300 border-t-primary-500 rounded-full animate-spin" />
    </div>
  )

  return (
    <div className="px-4 py-4 space-y-6">
      <div className="bg-gradient-to-br from-primary-500 to-emerald-600 rounded-2xl p-5 text-white">
        <div className="flex items-center gap-1.5 text-white/80 text-xs mb-1"><Sparkles className="w-3.5 h-3.5" /> AI 驱动</div>
        <h2 className="text-lg font-bold mb-1">让营销快人一步</h2>
        <p className="text-sm text-white/70">选择智能体，AI 为你生成专业营销内容</p>
      </div>
      {groups.map(([category, agents]) => (
        <section key={category}>
          <h3 className="text-sm font-semibold text-gray-500 mb-2">{category}</h3>
          <div className="space-y-2">
            {agents.map((agent) => (
              <Link key={agent.id} to={`/agent/${agent.id}`}
                className="flex items-center gap-3 px-4 py-3 bg-gray-50 rounded-xl active:bg-gray-100 transition-colors">
                <span className="text-2xl">{getAgentIcon(agent.id)}</span>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-medium text-gray-900">{agent.title}</h4>
                  <p className="text-xs text-gray-400 mt-0.5 truncate">{agent.subtitle || agent.desc}</p>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-300" />
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}
