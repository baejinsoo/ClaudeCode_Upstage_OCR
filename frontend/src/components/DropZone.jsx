import { useRef, useState } from 'react'

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf']
const MAX_SIZE = 10 * 1024 * 1024 // 10MB

export default function DropZone({ onFile, onError, disabled }) {
  const inputRef = useRef(null)
  const [isDragOver, setIsDragOver] = useState(false)
  const [selectedName, setSelectedName] = useState(null)

  const validate = (file) => {
    if (!ALLOWED_TYPES.includes(file.type)) {
      onError?.('JPG, PNG, PDF 파일만 지원합니다.')
      return false
    }
    if (file.size > MAX_SIZE) {
      onError?.('파일 크기가 10MB를 초과합니다.')
      return false
    }
    return true
  }

  const handleFile = (file) => {
    if (!validate(file)) return
    setSelectedName(file.name)
    onFile(file)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setIsDragOver(false)
    if (disabled) return
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }

  const handleChange = (e) => {
    const file = e.target.files[0]
    if (file) handleFile(file)
    // input 초기화 (같은 파일 재선택 허용)
    e.target.value = ''
  }

  const zoneClass = [
    'border-2 border-dashed rounded-xl p-12 text-center transition-colors duration-200',
    disabled
      ? 'opacity-50 cursor-not-allowed border-gray-300 bg-gray-50'
      : isDragOver
      ? 'border-indigo-500 bg-indigo-50 cursor-copy'
      : selectedName
      ? 'border-green-400 bg-green-50 cursor-pointer'
      : 'border-gray-300 bg-gray-50 hover:border-indigo-400 hover:bg-indigo-50 cursor-pointer',
  ].join(' ')

  return (
    <div
      className={zoneClass}
      onClick={() => !disabled && inputRef.current?.click()}
      onDragOver={(e) => { e.preventDefault(); if (!disabled) setIsDragOver(true) }}
      onDragLeave={() => setIsDragOver(false)}
      onDrop={handleDrop}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.pdf"
        className="hidden"
        onChange={handleChange}
        disabled={disabled}
      />

      <div className="flex flex-col items-center gap-3">
        {selectedName ? (
          <>
            <svg className="w-12 h-12 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-base font-medium text-green-700">{selectedName}</p>
            <p className="text-sm text-gray-400">파일을 변경하려면 클릭하세요</p>
          </>
        ) : (
          <>
            <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
            <p className="text-base font-medium text-gray-700">
              영수증을 드래그하거나 클릭하여 업로드
            </p>
            <p className="text-sm text-gray-400">JPG, PNG, PDF · 최대 10MB</p>
          </>
        )}
      </div>
    </div>
  )
}
