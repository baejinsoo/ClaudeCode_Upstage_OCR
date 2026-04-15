export default function ProgressBar({ visible }) {
  if (!visible) return null

  return (
    <div className="mt-4 animate-fade-in">
      <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
        <div className="h-full bg-indigo-500 rounded-full animate-pulse w-full" />
      </div>
      <p className="mt-2 text-sm text-center text-blue-600 font-medium">
        OCR 분석 중...
      </p>
    </div>
  )
}
