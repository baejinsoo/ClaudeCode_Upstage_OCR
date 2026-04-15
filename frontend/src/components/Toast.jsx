import { useEffect } from 'react'

const VARIANTS = {
  success: { bg: 'bg-green-500', icon: '✓' },
  error:   { bg: 'bg-red-500',   icon: '✕' },
  info:    { bg: 'bg-blue-500',  icon: 'ℹ' },
}

export default function Toast({ type = 'success', message, onClose }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000)
    return () => clearTimeout(timer)
  }, [onClose])

  const { bg, icon } = VARIANTS[type] ?? VARIANTS.info

  return (
    <div
      className={`fixed bottom-4 right-4 flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg text-sm font-medium text-white animate-slide-up z-50 ${bg}`}
    >
      <span className="text-base leading-none">{icon}</span>
      <span>{message}</span>
      <button
        onClick={onClose}
        className="ml-2 opacity-75 hover:opacity-100 text-lg leading-none"
        aria-label="닫기"
      >
        ×
      </button>
    </div>
  )
}
