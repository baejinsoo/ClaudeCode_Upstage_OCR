import { useState } from 'react'

export default function ReceiptImage({ path }) {
  const [error, setError] = useState(false)

  if (!path) return null

  // 백엔드 정적 파일 경로를 절대 URL로 변환
  const src = path.startsWith('http')
    ? path
    : `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'}/${path}`

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 py-8 text-gray-400
        border border-dashed border-gray-200 rounded-lg">
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
        <p className="text-xs">원본 이미지를 불러올 수 없습니다</p>
      </div>
    )
  }

  return (
    <div className="rounded-lg overflow-hidden border border-gray-200">
      <img
        src={src}
        alt="영수증 원본"
        className="w-full h-auto object-contain"
        onError={() => setError(true)}
      />
    </div>
  )
}
