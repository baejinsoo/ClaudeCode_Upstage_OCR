import { useState } from 'react'

const CATEGORIES = ['식료품', '외식', '카페', '편의점', '의류', '영화', '교통', '의료', '기타']
const PAYMENT_METHODS = ['신용카드', '체크카드', '현금', '모바일페이', '기타']

const inputClass =
  'w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 ' +
  'placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition'

const labelClass = 'block text-xs font-medium text-gray-500 mb-1'

export default function ParsePreview({ data, onSave, onCancel, saving }) {
  const [form, setForm] = useState({ ...data })

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }))

  const setItem = (idx, key, raw) => {
    const value = ['quantity', 'unit_price', 'total_price'].includes(key)
      ? Number(raw) || 0
      : raw
    setForm((f) => ({
      ...f,
      items: f.items.map((item, i) => (i === idx ? { ...item, [key]: value } : item)),
    }))
  }

  const removeItem = (idx) =>
    setForm((f) => ({ ...f, items: f.items.filter((_, i) => i !== idx) }))

  const addItem = () =>
    setForm((f) => ({
      ...f,
      items: [...f.items, { name: '', quantity: 1, unit_price: 0, total_price: 0 }],
    }))

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 mt-4 animate-fade-in">
      <h2 className="text-lg font-semibold text-gray-900 mb-5">파싱 결과 미리보기</h2>

      {/* 기본 정보 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
        <div>
          <label className={labelClass}>가게명</label>
          <input
            className={inputClass}
            value={form.store_name ?? ''}
            onChange={(e) => set('store_name', e.target.value)}
            placeholder="가게명"
          />
        </div>

        <div>
          <label className={labelClass}>날짜</label>
          <input
            type="date"
            className={inputClass}
            value={form.receipt_date ?? ''}
            onChange={(e) => set('receipt_date', e.target.value)}
          />
        </div>

        <div>
          <label className={labelClass}>시각</label>
          <input
            type="time"
            className={inputClass}
            value={form.receipt_time ?? ''}
            onChange={(e) => set('receipt_time', e.target.value)}
          />
        </div>

        <div>
          <label className={labelClass}>카테고리</label>
          <select
            className={inputClass}
            value={form.category ?? '기타'}
            onChange={(e) => set('category', e.target.value)}
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        <div>
          <label className={labelClass}>결제 수단</label>
          <select
            className={inputClass}
            value={form.payment_method ?? '기타'}
            onChange={(e) => set('payment_method', e.target.value)}
          >
            {PAYMENT_METHODS.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>
      </div>

      {/* 품목 목록 */}
      <div className="mb-5">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-semibold text-gray-700">품목 목록</h3>
          <button
            type="button"
            onClick={addItem}
            className="text-xs text-indigo-600 hover:text-indigo-700 font-medium"
          >
            + 항목 추가
          </button>
        </div>

        {form.items?.length > 0 ? (
          <div className="overflow-x-auto rounded-lg border border-gray-200">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-xs text-gray-500">
                <tr>
                  <th className="text-left px-3 py-2 font-medium">품목명</th>
                  <th className="text-right px-3 py-2 font-medium w-16">수량</th>
                  <th className="text-right px-3 py-2 font-medium w-28">단가 (₩)</th>
                  <th className="text-right px-3 py-2 font-medium w-28">합계 (₩)</th>
                  <th className="w-8" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {form.items.map((item, idx) => (
                  <tr key={idx} className="hover:bg-gray-50">
                    <td className="px-3 py-2">
                      <input
                        className="w-full text-sm border-0 focus:outline-none focus:ring-1 focus:ring-indigo-400 rounded px-1"
                        value={item.name}
                        onChange={(e) => setItem(idx, 'name', e.target.value)}
                        placeholder="품목명"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="number"
                        min="1"
                        className="w-full text-sm text-right border-0 focus:outline-none focus:ring-1 focus:ring-indigo-400 rounded px-1"
                        value={item.quantity}
                        onChange={(e) => setItem(idx, 'quantity', e.target.value)}
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="number"
                        min="0"
                        className="w-full text-sm text-right border-0 focus:outline-none focus:ring-1 focus:ring-indigo-400 rounded px-1"
                        value={item.unit_price}
                        onChange={(e) => setItem(idx, 'unit_price', e.target.value)}
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="number"
                        min="0"
                        className="w-full text-sm text-right border-0 focus:outline-none focus:ring-1 focus:ring-indigo-400 rounded px-1"
                        value={item.total_price}
                        onChange={(e) => setItem(idx, 'total_price', e.target.value)}
                      />
                    </td>
                    <td className="px-2 py-2 text-center">
                      <button
                        type="button"
                        onClick={() => removeItem(idx)}
                        className="text-gray-300 hover:text-red-500 transition-colors text-base leading-none"
                        aria-label="삭제"
                      >
                        ×
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-gray-400 text-center py-4 border border-dashed border-gray-200 rounded-lg">
            품목이 없습니다.
          </p>
        )}
      </div>

      {/* 금액 요약 */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6 bg-gray-50 rounded-lg p-4">
        <div>
          <label className={labelClass}>소계 (₩)</label>
          <input
            type="number" min="0"
            className={inputClass}
            value={form.subtotal ?? 0}
            onChange={(e) => set('subtotal', Number(e.target.value) || 0)}
          />
        </div>
        <div>
          <label className={labelClass}>할인 (₩)</label>
          <input
            type="number" min="0"
            className={inputClass}
            value={form.discount ?? 0}
            onChange={(e) => set('discount', Number(e.target.value) || 0)}
          />
        </div>
        <div>
          <label className={labelClass}>최종 합계 (₩)</label>
          <input
            type="number" min="0"
            className={`${inputClass} font-semibold text-indigo-700 bg-indigo-50 border-indigo-200`}
            value={form.total_amount ?? 0}
            onChange={(e) => set('total_amount', Number(e.target.value) || 0)}
          />
        </div>
      </div>

      {/* 버튼 */}
      <div className="flex justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          disabled={saving}
          className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 font-semibold text-sm
            hover:bg-gray-50 transition-colors disabled:opacity-50"
        >
          취소
        </button>
        <button
          type="button"
          onClick={() => onSave(form)}
          disabled={saving}
          className="px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm
            transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          {saving && (
            <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor"
                d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
            </svg>
          )}
          저장하기
        </button>
      </div>
    </div>
  )
}
