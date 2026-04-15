import { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'
import DropZone from '../components/DropZone'
import ProgressBar from '../components/ProgressBar'
import ParsePreview from '../components/ParsePreview'
import Toast from '../components/Toast'

export default function UploadPage() {
  const navigate = useNavigate()
  const [loading, setLoading]   = useState(false)  // OCR 처리 중
  const [saving, setSaving]     = useState(false)  // 저장 중
  const [parsed, setParsed]     = useState(null)   // OCR 결과
  const [error, setError]       = useState(null)   // 에러 메시지
  const [toast, setToast]       = useState(null)   // 토스트 { type, message }

  /* ── 파일 선택 → OCR 호출 ────────────────────── */
  const handleFile = async (file) => {
    setLoading(true)
    setError(null)
    setParsed(null)

    const formData = new FormData()
    formData.append('file', file)

    try {
      const { data } = await api.post('/api/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      setParsed(data)
    } catch (err) {
      const detail = err.response?.data?.detail ?? 'OCR 처리 중 오류가 발생했습니다.'
      setError(detail)
    } finally {
      setLoading(false)
    }
  }

  /* ── DropZone 파일 검증 에러 ─────────────────── */
  const handleFileError = (msg) => setError(msg)

  /* ── ParsePreview 저장 ───────────────────────── */
  const handleSave = async (updatedData) => {
    setSaving(true)
    try {
      // 백엔드 동기화 (사용자가 편집한 내용 반영)
      await api.put(`/api/expenses/${updatedData.id}`, updatedData)

      // localStorage 병행 저장 (Vercel 서버리스 대응)
      const existing = JSON.parse(localStorage.getItem('expenses') ?? '[]')
      const idx = existing.findIndex((e) => e.id === updatedData.id)
      if (idx >= 0) existing[idx] = updatedData
      else existing.push(updatedData)
      localStorage.setItem('expenses', JSON.stringify(existing))

      setToast({ type: 'success', message: '지출 내역이 저장되었습니다.' })
      setTimeout(() => navigate('/'), 1200)
    } catch (err) {
      const detail = err.response?.data?.detail ?? '저장 중 오류가 발생했습니다.'
      setToast({ type: 'error', message: detail })
    } finally {
      setSaving(false)
    }
  }

  /* ── ParsePreview 취소 ───────────────────────── */
  const handleCancel = () => {
    setParsed(null)
    setError(null)
  }

  const closeToast = useCallback(() => setToast(null), [])

  return (
    <main className="max-w-4xl mx-auto px-4 py-6 animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">영수증 업로드</h1>
        <p className="mt-1 text-sm text-gray-500">
          영수증 이미지나 PDF를 업로드하면 자동으로 내용을 파싱합니다.
        </p>
      </div>

      {/* DropZone */}
      <DropZone onFile={handleFile} onError={handleFileError} disabled={loading || saving} />

      {/* ProgressBar */}
      <ProgressBar visible={loading} />

      {/* 에러 배너 */}
      {error && (
        <div className="mt-4 flex items-start gap-3 bg-red-50 border border-red-200 text-red-700 rounded-lg p-4 animate-fade-in">
          <svg className="w-5 h-5 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div>
            <p className="text-sm font-medium">{error}</p>
            <button
              onClick={() => setError(null)}
              className="mt-1 text-xs underline hover:no-underline"
            >
              닫기
            </button>
          </div>
        </div>
      )}

      {/* ParsePreview */}
      {parsed && !loading && (
        <ParsePreview
          data={parsed}
          onSave={handleSave}
          onCancel={handleCancel}
          saving={saving}
        />
      )}

      {/* Toast */}
      {toast && (
        <Toast type={toast.type} message={toast.message} onClose={closeToast} />
      )}
    </main>
  )
}
