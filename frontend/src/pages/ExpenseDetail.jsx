import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import api from '../api/axios'
import Badge from '../components/Badge'
import EditForm from '../components/EditForm'
import Modal from '../components/Modal'
import ReceiptImage from '../components/ReceiptImage'
import Toast from '../components/Toast'

const fmt = (n) => `₩${(n ?? 0).toLocaleString()}`

export default function ExpenseDetail() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [expense, setExpense]       = useState(null)
  const [loading, setLoading]       = useState(true)
  const [editing, setEditing]       = useState(false)
  const [saving, setSaving]         = useState(false)
  const [showModal, setShowModal]   = useState(false)
  const [deleting, setDeleting]     = useState(false)
  const [toast, setToast]           = useState(null)
  const [error, setError]           = useState(null)

  /* ── 데이터 로드 ──────────────────────────── */
  const fetchExpense = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const { data } = await api.get('/api/expenses')
      const found = data.find((e) => e.id === id)

      if (found) {
        setExpense(found)
        return
      }

      // 백엔드에 없으면 localStorage 폴백
      const local = JSON.parse(localStorage.getItem('expenses') ?? '[]')
      const localFound = local.find((e) => e.id === id)
      if (localFound) {
        setExpense(localFound)
      } else {
        setError('해당 지출 내역을 찾을 수 없습니다.')
      }
    } catch {
      // localStorage 폴백
      const local = JSON.parse(localStorage.getItem('expenses') ?? '[]')
      const found = local.find((e) => e.id === id)
      if (found) setExpense(found)
      else setError('데이터를 불러오는 중 오류가 발생했습니다.')
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => { fetchExpense() }, [fetchExpense])

  /* ── 수정 저장 ────────────────────────────── */
  const handleSave = async (updatedData) => {
    setSaving(true)
    try {
      await api.put(`/api/expenses/${id}`, updatedData)

      // localStorage 동기화
      const local = JSON.parse(localStorage.getItem('expenses') ?? '[]')
      const idx = local.findIndex((e) => e.id === id)
      if (idx >= 0) local[idx] = updatedData
      localStorage.setItem('expenses', JSON.stringify(local))

      setExpense(updatedData)
      setEditing(false)
      setToast({ type: 'success', message: '수정 내용이 저장되었습니다.' })
    } catch {
      setToast({ type: 'error', message: '저장 중 오류가 발생했습니다.' })
    } finally {
      setSaving(false)
    }
  }

  /* ── 삭제 ─────────────────────────────────── */
  const handleDelete = async () => {
    setDeleting(true)
    try {
      await api.delete(`/api/expenses/${id}`)

      // localStorage 동기화
      const local = JSON.parse(localStorage.getItem('expenses') ?? '[]')
      localStorage.setItem('expenses', JSON.stringify(local.filter((e) => e.id !== id)))

      navigate('/')
    } catch {
      setShowModal(false)
      setDeleting(false)
      setToast({ type: 'error', message: '삭제 중 오류가 발생했습니다.' })
    }
  }

  /* ── 렌더링 ───────────────────────────────── */
  if (loading) {
    return (
      <main className="max-w-3xl mx-auto px-4 py-16 flex justify-center">
        <svg className="w-8 h-8 animate-spin text-indigo-400" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
        </svg>
      </main>
    )
  }

  if (error || !expense) {
    return (
      <main className="max-w-3xl mx-auto px-4 py-16 text-center">
        <p className="text-gray-500 mb-4">{error ?? '지출 내역을 찾을 수 없습니다.'}</p>
        <Link to="/" className="text-indigo-600 text-sm font-medium hover:underline">
          ← 대시보드로 돌아가기
        </Link>
      </main>
    )
  }

  return (
    <main className="max-w-3xl mx-auto px-4 py-6 animate-fade-in">
      {/* 상단 네비 */}
      <div className="flex items-center justify-between mb-6">
        <Link to="/" className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition-colors">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          대시보드
        </Link>

        {!editing && (
          <div className="flex gap-2">
            <button
              onClick={() => setEditing(true)}
              className="px-3 py-1.5 rounded-lg border border-gray-300 text-gray-700 text-sm font-medium
                hover:bg-gray-50 transition-colors"
            >
              수정
            </button>
            <button
              onClick={() => setShowModal(true)}
              className="px-3 py-1.5 rounded-lg border border-red-200 text-red-600 text-sm font-medium
                hover:bg-red-50 transition-colors"
            >
              삭제
            </button>
          </div>
        )}
      </div>

      {editing ? (
        /* 수정 모드 */
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 animate-scale-in">
          <h2 className="text-lg font-semibold text-gray-900 mb-5">지출 수정</h2>
          <EditForm
            data={expense}
            onSave={handleSave}
            onCancel={() => setEditing(false)}
            saving={saving}
          />
        </div>
      ) : (
        /* 상세 보기 모드 */
        <div className="space-y-4">
          {/* 헤더 카드 */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <h1 className="text-xl font-bold text-gray-900">{expense.store_name || '가게 미상'}</h1>
                <p className="text-sm text-gray-400 mt-0.5">
                  {expense.receipt_date || '날짜 없음'}
                  {expense.receipt_time ? ` ${expense.receipt_time}` : ''}
                </p>
              </div>
              <Badge category={expense.category} />
            </div>

            <p className="text-3xl font-bold text-gray-900 mb-4">{fmt(expense.total_amount)}</p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
              <div>
                <p className="text-xs text-gray-400 mb-0.5">소계</p>
                <p className="font-medium text-gray-700">{fmt(expense.subtotal)}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400 mb-0.5">할인</p>
                <p className="font-medium text-gray-700">{fmt(expense.discount)}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400 mb-0.5">결제 수단</p>
                <p className="font-medium text-gray-700">{expense.payment_method || '-'}</p>
              </div>
            </div>
          </div>

          {/* 품목 목록 */}
          {expense.items?.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
              <h2 className="text-sm font-semibold text-gray-700 mb-3">품목 목록</h2>
              <div className="overflow-x-auto rounded-lg border border-gray-100">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 text-xs text-gray-500">
                    <tr>
                      <th className="text-left px-3 py-2 font-medium">품목명</th>
                      <th className="text-right px-3 py-2 font-medium w-16">수량</th>
                      <th className="text-right px-3 py-2 font-medium w-28">단가</th>
                      <th className="text-right px-3 py-2 font-medium w-28">합계</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {expense.items.map((item, idx) => (
                      <tr key={idx} className="hover:bg-gray-50">
                        <td className="px-3 py-2 text-gray-900">{item.name}</td>
                        <td className="px-3 py-2 text-right text-gray-600">{item.quantity}</td>
                        <td className="px-3 py-2 text-right text-gray-600">{fmt(item.unit_price)}</td>
                        <td className="px-3 py-2 text-right font-medium text-gray-900">{fmt(item.total_price)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 원본 이미지 */}
          {expense.raw_image_path && (
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
              <h2 className="text-sm font-semibold text-gray-700 mb-3">원본 영수증</h2>
              <ReceiptImage path={expense.raw_image_path} />
            </div>
          )}
        </div>
      )}

      {/* 삭제 확인 Modal */}
      {showModal && (
        <Modal
          title="지출 내역 삭제"
          message={`"${expense.store_name || '이 항목'}"을 삭제합니다. 이 작업은 되돌릴 수 없습니다.`}
          onConfirm={handleDelete}
          onCancel={() => setShowModal(false)}
          loading={deleting}
        />
      )}

      {/* Toast */}
      {toast && (
        <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />
      )}
    </main>
  )
}
