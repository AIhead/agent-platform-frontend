import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { agentsApi } from '../lib/api'
import BusinessAgent from './agents/BusinessAgent'
import AcquisitionAgent from './agents/AcquisitionAgent'
import ConversionAgent from './agents/ConversionAgent'

export default function AgentRouter() {
  const { agentId } = useParams<{ agentId: string }>()
  const navigate = useNavigate()
  const [component, setComponent] = useState<string | null>(null)

  useEffect(() => {
    if (!agentId) return
    agentsApi.get(agentId).then((a) => {
      const g = a.group || ''
      if (g.includes('商业')) setComponent('business')
      else if (g.includes('获客')) setComponent('acquisition')
      else if (g.includes('成交')) setComponent('conversion')
      else setComponent('business')
    }).catch(() => navigate('/'))
  }, [agentId])

  if (component === 'business') return <BusinessAgent key={agentId} />
  if (component === 'acquisition') return <AcquisitionAgent key={agentId} />
  if (component === 'conversion') return <ConversionAgent key={agentId} />

  return <div className="flex justify-center py-20"><div className="w-6 h-6 border-2 border-primary-300 border-t-primary-500 rounded-full animate-spin" /></div>
}
