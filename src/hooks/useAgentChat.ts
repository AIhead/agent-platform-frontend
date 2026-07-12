import { useState, useRef, useCallback, useEffect } from 'react'
import { agentsApi, chatApi } from '../lib/api'

export interface Message {
  id: string; role: string; content: string; metadata_json: any; created_at: string
}
export interface Conversation {
  id: string; agent_id: string; agent_name?: string; title: string
  message_count: number; created_at: string; updated_at: string
}

export function useAgentChat(agentId: string | undefined) {
  const [messages, setMessages] = useState<Message[]>([])
  const [convId, setConvId] = useState<string | null>(null)
  const [streaming, setStreaming] = useState(false)
  const [streamText, setStreamText] = useState('')
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [isNearBottom, setIsNearBottom] = useState(true)
  const abortRef = useRef<AbortController | null>(null)

  const loadConversations = useCallback(() => {
    if (!agentId) return
    chatApi.listConversations(agentId).then((res: any) => setConversations(res.list || [])).catch(() => {})
  }, [agentId])

  const loadConversation = useCallback(async (id: string) => {
    try {
      const conv: any = await chatApi.getConversation(id)
      setConvId(id); setMessages(conv.messages || [])
      return true
    } catch { return false }
  }, [])

  const newChat = useCallback(() => {
    if (abortRef.current) { abortRef.current.abort(); abortRef.current = null }
    setConvId(null); setMessages([]); setStreamText(''); setStreaming(false)
  }, [])

  const stopStream = useCallback(() => {
    if (abortRef.current) { abortRef.current.abort(); abortRef.current = null }
    if (streamText) {
      const partial: Message = {
        id: `partial-${Date.now()}`, role: 'assistant',
        content: streamText + '\n\n⚠️ 已停止生成',
        metadata_json: null, created_at: new Date().toISOString(),
      }
      setMessages((prev) => [...prev, partial])
    }
    setStreamText(''); setStreaming(false)
  }, [streamText])

  const send = useCallback(async (params: Record<string, any>, userMessage: string) => {
    if (!agentId || streaming) return
    const input = userMessage.trim()
    if (!input && Object.values(params).every((v) => !v)) return

    const userMsg: Message = {
      id: `local-${Date.now()}`, role: 'user',
      content: input || `参数：${JSON.stringify(params)}`,
      metadata_json: null, created_at: new Date().toISOString(),
    }
    setMessages((prev) => [...prev, userMsg])
    setStreaming(true); setStreamText(''); setIsNearBottom(true)

    const controller = new AbortController()
    abortRef.current = controller

    try {
      const response = await chatApi.stream(agentId, params, input, convId || undefined, controller.signal)
      const reader = response.body?.getReader()
      if (!reader) throw new Error('No reader')
      const decoder = new TextDecoder()
      let buffer = ''; let fullText = ''

      while (true) {
        if (controller.signal.aborted) { reader.cancel(); break }
        const { done, value } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n'); buffer = lines.pop() || ''
        for (const line of lines) {
          if (!line.startsWith('data: ')) continue
          try {
            const data = JSON.parse(line.slice(6))
            if (data.chunk) { fullText += data.chunk; setStreamText(fullText) }
            if (data.done) {
              setStreamText(fullText); setStreaming(false)
              if (data.conversation_id) {
                setConvId(data.conversation_id)
                const conv: any = await chatApi.getConversation(data.conversation_id)
                setMessages(conv.messages || [])
                loadConversations()
              }
            }
            if (data.error) { fullText += `\n\n❌ ${data.error}`; setStreamText(fullText) }
          } catch {}
        }
      }
    } catch (e: any) {
      if (e.name !== 'AbortError') setStreamText((p) => p + `\n\n❌ ${e.message}`)
    } finally {
      setStreaming(false); abortRef.current = null
    }
  }, [agentId, convId, streaming, loadConversations])

  const handleScroll = useCallback((el: HTMLDivElement) => {
    const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 80
    setIsNearBottom(nearBottom)
  }, [])

  useEffect(() => {
    if (!agentId) return
    newChat()
    loadConversations()
  }, [agentId])

  return {
    messages, convId, streaming, streamText, conversations, isNearBottom,
    send, stopStream, newChat, loadConversation, loadConversations,
    handleScroll, setIsNearBottom,
  }
}
