import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'
import SummaryCard from '../components/SummaryCard'
import FilterBar from '../components/FilterBar'
import ExpenseCard from '../components/ExpenseCard'

export default function Dashboard() {
  const [expenses, setExpenses]   = useState([])
  const [summary, setSummary]     = useState(null)
  const [loading, setLoading]     = useState(true)
  const [error, setError]         = useState(null)

  // 필터 임시 상태 (FilterBar 내 입력값)
  const [from, setFrom] = useState('')
  const [to, setTo]     = useState('')

  // 실제 적용된 필터 (API 호출에 사용)
  const [appliedFrom, setAppliedFrom] = useState('')
  const [appliedTo, setAppliedTo]     = useState('')

  /* ── 데이터 로드 ──────────────────────────────── */
  const fetchData = useCallback(async (fromDate, toDate) => {
    setLoading(true)
    setError(null)
    try {
      const params = {}
      if (fromDate) params.from = fromDate
      if (toDate)   params.to   = toDate

      const [expRes, sumRes] = await Promise.all([
        api.get('/api/expenses', { params }),
        api.get('/api/summary'),
      ])

      let data = expRes.data
      // Vercel 서버리스 대응: 백엔드 데이터 없으면 localStorage 폴백
      if (!data || data.length === 0) {
        const local = JSON.parse(localStorage.getItem('expenses') ?? '[]')
        if (local.length > 0) {
          data = local
          if (fromDate) data = data.filter((e) => (e.receipt_date || '') >= fromDate)
          if (toDate)   data = data.filter((e) => (e.receipt_date || '') <= toDate)
        }
      }

      // 최신순 정렬
      data.sort((a, b) => {
        const da = a.receipt_date || a.created_at || ''
        const db = b.receipt_date || b.created_at || ''
        return db.localeCompare(da)
      })

      setExpenses(data)
      setSummary(sumRes.data)
    } catch (err) {
      setError('데이터를 불러오는 중 오류가 발생했습니다.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchData(appliedFrom, appliedTo)
  }, [fetchData, appliedFrom, appliedTo])

  /* ── FilterBar 핸들러 ─────────────────────────── */
  const handleFilterChange = (key, value) => {
    if (key === 'from') setFrom(value)
    else if (key === 'to') setTo(value)
    else if (key === 'apply') {
      setAppliedFrom(from)
      setAppliedTo(to)
    }
  }

  const handleReset = () => {
    setFrom('')
    setTo('')
    setAppliedFrom('')
    setAppliedTo('')
  }

  /* ── 렌더링 ───────────────────────────────────── */
  return (
    <main className="max-w-4xl mx-auto px-4 py-6 animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">지출 내역</h1>
        <p className="mt-1 text-sm text-gray-500">업로드한 영수증을 확인하고 관리합니다.</p>
      </div>

      {/* 요약 카드 */}
      {summary && <SummaryCard summary={summary} />}

      {/* 필터 바 */}
      <FilterBar
        from={from}
        to={to}
        onChange={handleFilterChange}
        onReset={handleReset}
      />

      {/* 로딩 */}
      {loading && (
        <div className="flex justify-center py-16">
          <svg className="w-8 h-8 animate-spin text-indigo-400" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor"
              d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
          </svg>
        </div>
      )}

      {/* 에러 */}
      {!loading && error && (
        <div className="flex items-center gap-3 bg-red-50 border border-red-200 text-red-700 rounded-lg p-4">
          <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p className="text-sm">{error}</p>
        </div>
      )}

      {/* 빈 상태 */}
      {!loading && !error && expenses.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 text-center animate-fade-in">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414A1 1 0 0121 9.414V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <p className="text-gray-500 font-medium mb-1">아직 지출 내역이 없습니다</p>
          <p className="text-sm text-gray-400 mb-6">영수증을 업로드하면 여기에 표시됩니다.</p>
          <Link
            to="/upload"
            className="px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors"
          >
            첫 영수증 등록하기
          </Link>
        </div>
      )}

      {/* 지출 카드 그리드 */}
      {!loading && !error && expenses.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {expenses.map((expense) => (
            <ExpenseCard key={expense.id} expense={expense} />
          ))}
        </div>
      )}
    </main>
  )
}
