import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Navbar from './components/Navbar.jsx'
import Home from './pages/Home.jsx'
import Medicines from './pages/Medicines.jsx'
import Order from './pages/Order.jsx'
import OrderHistory from './pages/OrderHistory.jsx'
import Batches from './pages/Batches.jsx'
import './App.css'

function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <Navbar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/medicines" element={<Medicines />} />
            <Route path="/order" element={<Order />} />
            <Route path="/history" element={<OrderHistory />} />
            <Route path="/batches" element={<Batches />} />
          </Routes>
        </main>
        <footer className="site-footer">
          <p>Pharmacy Management System</p>
          <span>Care, organized.</span>
        </footer>
      </div>
    </BrowserRouter>
  )
}

export default App
