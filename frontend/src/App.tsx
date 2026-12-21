import { Route, Routes } from 'react-router-dom'
import { ChatWidget } from './components/ChatWidget'
import { Footer } from './components/Footer'
import { Navbar } from './components/Navbar'
import { ProtectedRoute } from './components/ProtectedRoute'
import { AdminDashboard } from './pages/AdminDashboard'
import { Booking } from './pages/Booking'
import { Contact } from './pages/Contact'
import { Doctors } from './pages/Doctors'
import { EmployeeAppointments } from './pages/EmployeeAppointments'
import { FrameDetail } from './pages/FrameDetail'
import { Frames } from './pages/Frames'
import { Home } from './pages/Home'
import { Login } from './pages/Login'
import { MyAppointments } from './pages/MyAppointments'
import { Profile } from './pages/Profile'
import { Register } from './pages/Register'
import { Services } from './pages/Services'

export function App() {
  return (
    <div className="flex min-h-screen w-full max-w-none flex-col bg-slate-50 text-slate-900">
      <Navbar />

      <main className="w-full max-w-none flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/usluge" element={<Services />} />
          <Route path="/okviri" element={<Frames />} />
          <Route path="/okviri/:slug" element={<FrameDetail />} />
          <Route path="/kontakt" element={<Contact />} />
          <Route path="/lekari" element={<Doctors />} />
          <Route path="/prijava" element={<Login />} />
          <Route path="/registracija" element={<Register />} />

          <Route
            path="/profil"
            element={
              <ProtectedRoute allowedRoles={['PATIENT', 'EMPLOYEE', 'ADMIN']}>
                <Profile />
              </ProtectedRoute>
            }
          />

          <Route
            path="/zakazivanje"
            element={
              <ProtectedRoute allowedRoles={['PATIENT']}>
                <Booking />
              </ProtectedRoute>
            }
          />

          <Route
            path="/moji-termini"
            element={
              <ProtectedRoute allowedRoles={['PATIENT']}>
                <MyAppointments />
              </ProtectedRoute>
            }
          />

          <Route
            path="/zaposleni/termini"
            element={
              <ProtectedRoute allowedRoles={['EMPLOYEE', 'ADMIN']}>
                <EmployeeAppointments />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
        </Routes>
      </main>

      <Footer />
      <ChatWidget />
    </div>
  )
}

export default App