const CATEGORY_COLORS = {
  '식료품': 'bg-green-100 text-green-700',
  '외식':   'bg-orange-100 text-orange-700',
  '카페':   'bg-yellow-100 text-yellow-700',
  '편의점': 'bg-cyan-100 text-cyan-700',
  '의류':   'bg-pink-100 text-pink-700',
  '영화':   'bg-violet-100 text-violet-700',
  '교통':   'bg-blue-100 text-blue-700',
  '의료':   'bg-red-100 text-red-700',
  '기타':   'bg-gray-100 text-gray-700',
}

export default function Badge({ category }) {
  const color = CATEGORY_COLORS[category] ?? CATEGORY_COLORS['기타']
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${color}`}>
      {category || '기타'}
    </span>
  )
}
