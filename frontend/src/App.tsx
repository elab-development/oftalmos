import { Navigate, Route, Routes } from 'react-router-dom'
import { Footer } from './components/Footer'
import { Navbar } from './components/Navbar'
import { ProtectedRoute } from './components/ProtectedRoute'
import { AdminDashboard } from './pages/AdminDashboard'
import { Booking } from './pages/Booking'
import { Doctors } from './pages/Doctors'
import { EmployeeAppointments } from './pages/EmployeeAppointments'
import { Frames } from './pages/Frames'
import { Home } from './pages/Home'
import { Login } from './pages/Login'
import { MyAppointments } from './pages/MyAppointments'
import { MyExaminations } from './pages/MyExaminations'
import { PatientRecord } from './pages/PatientRecord'
import { Profile } from './pages/Profile'
import { Register } from './pages/Register'
import { Services } from './pages/Services'

export function App() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/usluge" element={<Services />} />
          <Route path="/okviri" element={<Frames />} />
          <Route path="/lekari" element={<Doctors />} />
          <Route path="/prijava" element={<Login />} />
          <Route path="/registracija" element={<Register />} />

          <Route
            path="/profil"
            element={
              <ProtectedRoute>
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
            path="/moji-nalazi"
            element={
              <ProtectedRoute allowedRoles={['PATIENT']}>
                <MyExaminations />
              </ProtectedRoute>
            }
          />

          <Route
            path="/zaposleni/termini"
            element={
              <ProtectedRoute allowedRoles={['EMPLOYEE']}>
                <EmployeeAppointments />
              </ProtectedRoute>
            }
          />
          <Route
            path="/zaposleni/kartoni"
            element={
              <ProtectedRoute allowedRoles={['EMPLOYEE']}>
                <PatientRecord />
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

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}

export default App