export default function FilterBar({ from, to, onChange, onReset }) {
  return (
    <div className="flex flex-wrap items-end gap-3 mb-6 bg-white rounded-xl border border-gray-200 shadow-sm p-4">
      <div className="flex items-center gap-2">
        <label className="text-xs font-medium text-gray-500 whitespace-nowrap">시작일</label>
        <input
          type="date"
          value={from}
          onChange={(e) => onChange('from', e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900
            focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
        />
      </div>

      <div className="flex items-center gap-2">
        <label className="text-xs font-medium text-gray-500 whitespace-nowrap">종료일</label>
        <input
          type="date"
          value={to}
          onChange={(e) => onChange('to', e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900
            focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
        />
      </div>

      <div className="flex gap-2 ml-auto">
        <button
          type="button"
          onClick={onReset}
          className="px-4 py-2 rounded-lg border border-gray-300 text-gray-600 text-sm font-medium
            hover:bg-gray-50 transition-colors"
        >
          초기화
        </button>
        <button
          type="button"
          onClick={() => onChange('apply')}
          className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium
            transition-colors"
        >
          조회
        </button>
      </div>
    </div>
  )
}
