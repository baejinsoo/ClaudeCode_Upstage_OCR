import Badge from './Badge'

const fmt = (n) => `₩${(n ?? 0).toLocaleString()}`

export default function SummaryCard({ summary }) {
  const { total_amount, this_month_amount, count, category_summary } = summary ?? {}

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
      {/* 전체 지출 */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
        <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">전체 지출</p>
        <p className="text-3xl font-bold text-gray-900 mt-2">{fmt(total_amount)}</p>
        <p className="text-xs text-gray-400 mt-1">총 {count ?? 0}건</p>
      </div>

      {/* 이번달 지출 */}
      <div className="bg-indigo-50 rounded-xl border border-indigo-100 shadow-sm p-5">
        <p className="text-xs font-medium text-indigo-500 uppercase tracking-wide">이번달 지출</p>
        <p className="text-3xl font-bold text-indigo-600 mt-2">{fmt(this_month_amount)}</p>
        <p className="text-xs text-indigo-400 mt-1">
          {new Date().toLocaleDateString('ko-KR', { year: 'numeric', month: 'long' })} 기준
        </p>
      </div>

      {/* 카테고리별 요약 */}
      {category_summary?.length > 0 && (
        <div className="sm:col-span-2 bg-white rounded-xl border border-gray-200 shadow-sm p-5">
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-3">
            카테고리별 지출
          </p>
          <div className="flex flex-wrap gap-3">
            {category_summary.map(({ category, amount }) => (
              <div key={category} className="flex items-center gap-2">
                <Badge category={category} />
                <span className="text-sm font-semibold text-gray-700">{fmt(amount)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
