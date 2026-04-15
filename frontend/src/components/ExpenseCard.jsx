import { useNavigate } from 'react-router-dom'
import Badge from './Badge'

const fmt = (n) => `₩${(n ?? 0).toLocaleString()}`

export default function ExpenseCard({ expense }) {
  const navigate = useNavigate()
  const { id, store_name, receipt_date, receipt_time, category, total_amount, payment_method } = expense

  return (
    <div
      onClick={() => navigate(`/expense/${id}`)}
      className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 cursor-pointer
        hover:shadow-md hover:border-indigo-200 transition-all animate-scale-in"
    >
      <div className="flex items-start justify-between gap-2 mb-3">
        <h3 className="text-sm font-semibold text-gray-900 truncate">{store_name || '가게 미상'}</h3>
        <Badge category={category} />
      </div>

      <p className="text-2xl font-bold text-gray-900 mb-3">{fmt(total_amount)}</p>

      <div className="flex items-center justify-between text-xs text-gray-400">
        <span>
          {receipt_date || '날짜 없음'}
          {receipt_time ? ` ${receipt_time}` : ''}
        </span>
        <span className="bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">
          {payment_method || '결제수단 미상'}
        </span>
      </div>
    </div>
  )
}
