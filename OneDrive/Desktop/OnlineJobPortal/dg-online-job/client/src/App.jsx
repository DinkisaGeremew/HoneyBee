import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Jobs from './pages/Jobs'
import JobDetail from './pages/JobDetail'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import AdminDashboard from './pages/AdminDashboard'
import PostJob from './pages/PostJob'
import EditJob from './pages/EditJob'

const PrivateRoute = ({ children, roles }) => {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" />
  if (roles && !roles.includes(user.role)) return <Navigate to="/" />
  return children
}

const HIDE_NAVBAR_PATHS = ['/dashboard', '/admin', '/post-job']

export default function App() {
  const location = useLocation()
  const hideNavbar = HIDE_NAVBAR_PATHS.some(p => location.pathname.startsWith(p))

  return (
    <div className="app">
      {!hideNavbar && <Navbar />}
      <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/jobs" element={<Jobs />} />
          <Route path="/jobs/:id" element={<JobDetail />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
          <Route path="/post-job" element={<PrivateRoute roles={['company','admin','private_client']}><PostJob /></PrivateRoute>} />
          <Route path="/admin" element={<PrivateRoute roles={['admin']}><AdminDashboard /></PrivateRoute>} />
          <Route path="/admin/edit-job/:id" element={<PrivateRoute roles={['admin']}><EditJob /></PrivateRoute>} />
        </Routes>
    </div>
  )
}
