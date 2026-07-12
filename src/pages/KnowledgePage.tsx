import { useEffect, useState, useRef } from 'react'
import { knowledgeApi } from '../lib/api'
import { useIsAdmin } from '../stores/authStore'
import { formatDate } from '../lib/utils'
import { Upload, FileText, Trash2, Loader2, Search, Eye } from 'lucide-react'

interface KnowledgeDoc { id: string; title: string; fileType: string; status: string; createdAt: number }

export default function KnowledgePage() {
  const [docs, setDocs] = useState<KnowledgeDoc[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [searchResults, setSearchResults] = useState<any[]>([])
  const [searching, setSearching] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)
  const isAdmin = useIsAdmin()

  const loadDocs = () => {
    knowledgeApi.list().then((res: any) => setDocs(res.list || [])).catch(() => {}).finally(() => setLoading(false))
  }
  useEffect(() => { loadDocs() }, [])

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files; if (!files || files.length === 0) return
    setUploading(true)
    try { for (const file of Array.from(files)) await knowledgeApi.upload(file); await loadDocs() }
    catch (err: any) { alert('上传失败：' + err.message) }
    finally { setUploading(false); if (fileRef.current) fileRef.current.value = '' }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('确认删除？')) return
    try { await knowledgeApi.delete(id); setDocs((p) => p.filter((d) => d.id !== id)) }
    catch (err: any) { alert('删除失败：' + err.message) }
  }

  const toggleSelect = (id: string) => setSelected((prev) => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n })
  const selectAll = () => { if (selected.size === filtered.length) { setSelected(new Set()); return }; setSelected(new Set(filtered.map((d) => d.id))) }

  const batchDelete = async () => {
    if (selected.size === 0) return
    if (!confirm(`确认删除 ${selected.size} 个文档？`)) return
    try { await knowledgeApi.batchDelete(Array.from(selected)); setDocs((p) => p.filter((d) => !selected.has(d.id))); setSelected(new Set()) }
    catch (err: any) { alert('失败：' + err.message) }
  }

  const handleSearch = async (keyword: string) => {
    setSearch(keyword)
    if (!keyword.trim()) { setSearchResults([]); return }
    setSearching(true)
    try { const res: any = await knowledgeApi.search(keyword); setSearchResults(res.results || []) }
    catch { setSearchResults([]) }
    finally { setSearching(false) }
  }

  const filtered = docs.filter((d) => !search || d.title.toLowerCase().includes(search.toLowerCase()))
  const readyCount = docs.filter((d) => d.status === 'ready').length

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-3 bg-primary-50/50 border-b border-primary-50">
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-600">共 <b className="text-gray-900">{docs.length}</b> 个文档{isAdmin && <>, <b className="text-primary-500">{readyCount}</b> 已索引</>}</span>
          {!isAdmin && <span className="text-[10px] text-gray-400 flex items-center gap-1"><Eye className="w-3 h-3" /> 只读</span>}
        </div>
      </div>

      {isAdmin && (
        <div className="p-4">
          <label className="block border-2 border-dashed border-gray-200 rounded-xl p-6 text-center cursor-pointer hover:border-primary-300 hover:bg-primary-50/30 transition-colors">
            <input ref={fileRef} type="file" accept=".txt,.pdf,.docx" multiple onChange={handleUpload} className="hidden" disabled={uploading} />
            {uploading ? <div className="flex flex-col items-center gap-2 text-primary-500"><Loader2 className="w-8 h-8 animate-spin" /><span className="text-sm">处理中...</span></div>
              : <div className="flex flex-col items-center gap-2 text-gray-400"><Upload className="w-8 h-8" /><span className="text-sm">上传 TXT / PDF / Word</span><span className="text-xs text-gray-300">自动提取文本并向量索引</span></div>}
          </label>
        </div>
      )}

      {docs.length > 0 && (
        <div className="px-4 pb-2 space-y-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300" />
            <input value={search} onChange={(e) => handleSearch(e.target.value)} placeholder="搜索文档内容..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-gray-50 rounded-lg border-0 outline-none focus:ring-1 focus:ring-primary-300" />
          </div>
          {isAdmin && selected.size > 0 && (
            <div className="flex items-center gap-2 px-2 py-1.5 bg-red-50 rounded-lg">
              <span className="text-xs text-red-600">已选 {selected.size} 个</span>
              <button onClick={selectAll} className="text-xs text-gray-500 ml-auto">全选</button>
              <button onClick={batchDelete} className="px-3 py-1 text-xs bg-red-500 text-white rounded-lg hover:bg-red-600">删除选中</button>
            </div>
          )}
          {isAdmin && <div className="flex items-center gap-2 text-xs"><button onClick={selectAll} className="text-gray-400 hover:text-primary-500">{selected.size === filtered.length && filtered.length > 0 ? '取消全选' : '全选'}</button></div>}
        </div>
      )}

      {searchResults.length > 0 && (
        <div className="px-4 pb-3">
          <p className="text-xs text-gray-400 mb-2">搜索到 {searchResults.length} 条</p>
          <div className="space-y-2">
            {searchResults.map((r: any, i: number) => (
              <div key={i} className="p-3 bg-yellow-50 rounded-lg">
                <div className="text-xs font-medium text-gray-700 mb-1">{r.docTitle}</div>
                {r.snippets.slice(0, 3).map((s: string, j: number) => <div key={j} className="text-xs text-gray-500 mb-0.5 leading-relaxed">{s}</div>)}
              </div>
            ))}
          </div>
        </div>
      )}

      {searching && <div className="flex justify-center py-4"><Loader2 className="w-5 h-5 animate-spin text-gray-300" /></div>}

      <div className="flex-1 overflow-y-auto px-4">
        {loading ? <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-gray-300" /></div>
          : filtered.length === 0 ? <div className="text-center py-12 text-gray-400"><FileText className="w-10 h-10 mx-auto mb-2 text-gray-200" /><p className="text-sm">{search ? '无匹配文档' : '尚未上传文档'}</p></div>
            : <div className="space-y-1">
              {filtered.map((doc) => (
                <div key={doc.id} className={`flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-gray-50 transition-colors group ${selected.has(doc.id) ? 'bg-primary-50/50' : ''}`}>
                  {isAdmin && <input type="checkbox" checked={selected.has(doc.id)} onChange={() => toggleSelect(doc.id)} className="w-4 h-4 rounded border-gray-300 text-primary-500" />}
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-medium flex-shrink-0 ${doc.status === 'ready' ? 'bg-green-50 text-green-600' : doc.status === 'processing' ? 'bg-yellow-50 text-yellow-600' : 'bg-red-50 text-red-500'}`}>
                    {({ 'text/plain': 'TXT', 'application/pdf': 'PDF', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'W' } as any)[doc.fileType] || '?'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-gray-800 truncate">{doc.title}</div>
                    <div className="text-xs text-gray-400 flex items-center gap-2">
                      <span>{typeof doc.createdAt === 'number' ? formatDate(new Date(doc.createdAt).toISOString()) : ''}</span>
                      <span className={doc.status === 'ready' ? 'text-green-500' : 'text-yellow-500'}>
                        {doc.status === 'ready' ? '● 已索引' : doc.status === 'processing' ? '◌ 处理中' : '✕ 失败'}
                      </span>
                    </div>
                  </div>
                  {isAdmin && <button onClick={() => handleDelete(doc.id)} className="p-1.5 text-gray-300 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"><Trash2 className="w-4 h-4" /></button>}
                </div>
              ))}
            </div>}
      </div>
    </div>
  )
}
