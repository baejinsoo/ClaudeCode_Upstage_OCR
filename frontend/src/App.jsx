import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Header from './components/Header'
import Dashboard from './pages/Dashboard'
import UploadPage from './pages/UploadPage'
import ExpenseDetail from './pages/ExpenseDetail'

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-50">
        <Header />
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/upload" element={<UploadPage />} />
          <Route path="/expense/:id" element={<ExpenseDetail />} />
        </Routes>
      </div>
    </BrowserRouter>
  )
}
