import { useEffect, useState, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { agentsApi } from '../../lib/api'
import { useAgentChat } from '../../hooks/useAgentChat'
import { cn } from '../../lib/utils'
import { Send, ArrowLeft, History, Plus, Square, ChevronDown } from 'lucide-react'

export default function AcquisitionAgent() {
  const { agentId } = useParams<{ agentId: string }>()
  const navigate = useNavigate()
  const chat = useAgentChat(agentId)
  const msgRef = useRef<HTMLDivElement>(null)
  const endRef = useRef<HTMLDivElement>(null)

  const [agent, setAgent] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [userInput, setUserInput] = useState('')
  const [showHistory, setShowHistory] = useState(false)
  const [fields, setFields] = useState<any[]>([])
  const [formValues, setFormValues] = useState<Record<string, any>>({})
  const [func, setFunc] = useState('')
  const [subGroups, setSubGroups] = useState<Record<string, string[]>>({})

  useEffect(() => {
    if (!agentId) return
    setLoading(true)
    Promise.all([agentsApi.get(agentId), agentsApi.config(agentId)])
      .then(([a, cfg]) => {
        setAgent({ ...a, ...cfg })
        setFields(cfg.fields || [])
        setSubGroups(cfg.subFunctionGroups || {})
        const fns = cfg.subFunctions || []
        setFunc(fns[0] || '')
        // Init defaults
        const vals: Record<string, any> = {}
        ;(cfg.fields || []).forEach((f: any) => {
          vals[f.key] = f.defaultValue ?? ''
        })
        setFormValues(vals)
      })
      .catch(() => navigate('/'))
      .finally(() => setLoading(false))
  }, [agentId])

  useEffect(() => {
    if (chat.isNearBottom) endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chat.messages, chat.streamText, chat.isNearBottom])

  if (loading) return <div className="flex justify-center py-20"><div className="w-6 h-6 border-2 border-primary-300 border-t-primary-500 rounded-full animate-spin" /></div>
  if (!agent) return null

  const handleSend = () => {
    const relevantKeys = subGroups[func] || []
    const p: Record<string, any> = { sub_function: func }
    relevantKeys.forEach((k: string) => { if (formValues[k]) p[k] = formValues[k] })
    chat.send(p, userInput); setUserInput('')
  }

  const visibleFields = (subGroups[func] || []).map((k: string) => fields.find((f: any) => f.key === k)).filter(Boolean)
  const subFuncs = agent.subFunctions || []

  return (
    <div className="flex flex-col h-[calc(100vh-7rem)] relative">
      {showHistory && (
        <>
          <div className="absolute inset-0 z-30 bg-black/40" onClick={() => setShowHistory(false)} />
          <div className="absolute top-0 right-0 bottom-0 w-[72%] z-40 bg-white shadow-2xl">
            <div className="p-3 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-sm font-medium">历史会话</h3>
              <button onClick={() => setShowHistory(false)} className="text-xs text-gray-400">关闭</button>
            </div>
            <div className="overflow-y-auto h-full pb-20 p-2 space-y-1">
              {chat.conversations.length === 0 ? (
                <p className="text-xs text-gray-400 text-center py-8">暂无历史会话</p>
              ) : chat.conversations.map((c) => (
                <button key={c.id} onClick={() => { chat.loadConversation(c.id); setShowHistory(false) }}
                  className={cn('w-full text-left p-2.5 rounded-lg text-xs hover:bg-gray-50', chat.convId === c.id && 'bg-primary-50')}>
                  <div className="truncate font-medium text-gray-800">{c.title}</div>
                  <div className="text-gray-400 mt-0.5 text-[10px]">{c.message_count}条</div>
                </button>
              ))}
            </div>
          </div>
        </>
      )}

      <div className="flex items-center gap-3 px-4 py-2 border-b border-gray-100 flex-shrink-0">
        <button onClick={() => navigate('/')} className="p-1 -ml-1"><ArrowLeft className="w-5 h-5 text-gray-500" /></button>
        <span className="text-xl">🎬</span>
        <div className="flex-1 min-w-0">
          <h1 className="text-sm font-semibold text-gray-900 truncate">{agent.title}</h1>
          <p className="text-xs text-gray-400 truncate">{agent.subtitle}</p>
        </div>
        <button onClick={chat.newChat} className="p-1.5 text-gray-400 hover:text-primary-500"><Plus className="w-4 h-4" /></button>
        <button onClick={() => { setShowHistory(!showHistory); chat.loadConversations() }}
          className={cn('p-1.5 rounded-lg', showHistory ? 'bg-primary-50 text-primary-500' : 'text-gray-400')}>
          <History className="w-4 h-4" />
        </button>
      </div>

      <div className="px-4 py-2 space-y-2 border-b border-gray-50 flex-shrink-0">
        <select value={func} onChange={(e) => setFunc(e.target.value)}
          className="w-full px-3 py-2 text-sm bg-gray-50 rounded-lg border-0 outline-none focus:ring-1 focus:ring-primary-300">
          {subFuncs.map((s: string) => <option key={s} value={s}>{s}</option>)}
        </select>
        {visibleFields.length > 0 && (
          <div className="grid grid-cols-2 gap-2">
            {visibleFields.map((f: any) => (
              <div key={f.key}>
                <label className="block text-[10px] text-gray-400 mb-0.5">{f.label}</label>
                {f.type === 'select' ? (
                  <select value={formValues[f.key] || ''} onChange={(e) => setFormValues({ ...formValues, [f.key]: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-gray-50 rounded-lg border-0 outline-none focus:ring-1 focus:ring-primary-300">
                    {(f.options || []).map((o: any) => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                ) : f.type === 'boolean' ? (
                  <label className="flex items-center gap-2 cursor-pointer py-1">
                    <input type="checkbox" checked={formValues[f.key] || false} onChange={(e) => setFormValues({ ...formValues, [f.key]: e.target.checked })}
                      className="w-4 h-4 rounded border-gray-300 text-primary-500" />
                    <span className="text-sm text-gray-600">{f.label}</span>
                  </label>
                ) : (
                  <input type="text" value={formValues[f.key] || ''} onChange={(e) => setFormValues({ ...formValues, [f.key]: e.target.value })}
                    placeholder={f.placeholder || f.label} className="w-full px-3 py-2 text-sm bg-gray-50 rounded-lg border-0 outline-none focus:ring-1 focus:ring-primary-300" />
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <div ref={msgRef} onScroll={(e) => chat.handleScroll(e.currentTarget)} className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
        {chat.messages.map((m) => (
          <div key={m.id} className={cn('flex gap-2 max-w-[90%]', m.role === 'user' ? 'ml-auto flex-row-reverse' : '')}>
            <div className={cn('w-6 h-6 rounded-full flex items-center justify-center text-xs flex-shrink-0', m.role === 'user' ? 'bg-primary-100 text-primary-600' : 'bg-gray-100 text-gray-500')}>
              {m.role === 'user' ? '我' : '🎬'}
            </div>
            <div className={cn('rounded-xl px-3 py-2 text-sm leading-relaxed', m.role === 'user' ? 'bg-primary-500 text-white rounded-tr-sm' : 'bg-gray-50 text-gray-800 rounded-tl-sm')}>
              <div className="whitespace-pre-wrap">{m.content}</div>
            </div>
          </div>
        ))}
        {chat.streaming && (
          <div className="flex gap-2 max-w-[90%]">
            <div className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center text-xs">🎬</div>
            <div className="rounded-xl rounded-tl-sm px-3 py-2 text-sm bg-gray-50 text-gray-800 min-w-[60px]">
              {chat.streamText ? <div className="whitespace-pre-wrap">{chat.streamText}<span className="cursor-blink" /></div> :
                <div className="flex items-center gap-1.5 text-gray-400"><span className="w-1.5 h-1.5 bg-gray-300 rounded-full animate-bounce" /><span className="w-1.5 h-1.5 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} /><span className="w-1.5 h-1.5 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} /></div>}
            </div>
          </div>
        )}
        {chat.messages.length === 0 && !chat.streaming && (
          <div className="text-center py-16 text-gray-400">
            <div className="text-4xl mb-3">🎬</div>
            <p className="text-sm">{func.includes('直播策略') ? '描述你的人设和业务' : '设置参数，输入内容主题'}</p>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {!chat.isNearBottom && (
        <button onClick={() => { chat.setIsNearBottom(true); endRef.current?.scrollIntoView({ behavior: 'smooth' }) }}
          className="absolute bottom-16 right-4 w-8 h-8 bg-white border border-gray-200 rounded-full shadow flex items-center justify-center z-10">
          <ChevronDown className="w-4 h-4 text-gray-500" />
        </button>
      )}

      <div className="px-3 py-2 border-t border-gray-100 flex gap-2 items-end flex-shrink-0">
        <textarea value={userInput} onChange={(e) => setUserInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend() }}}
          placeholder={func.includes('直播策略') ? '描述你的人设和业务...' : '输入需求...'}
          rows={1} disabled={chat.streaming}
          className="flex-1 px-3 py-2 text-sm bg-gray-50 rounded-xl border-0 outline-none resize-none disabled:opacity-50" />
        {chat.streaming ? (
          <button onClick={chat.stopStream} className="p-2 bg-red-500 hover:bg-red-600 text-white rounded-lg flex-shrink-0"><Square className="w-4 h-4" fill="currentColor" /></button>
        ) : (
          <button onClick={handleSend} className="p-2 bg-primary-500 hover:bg-primary-600 text-white rounded-lg flex-shrink-0"><Send className="w-4 h-4" /></button>
        )}
      </div>
    </div>
  )
}
