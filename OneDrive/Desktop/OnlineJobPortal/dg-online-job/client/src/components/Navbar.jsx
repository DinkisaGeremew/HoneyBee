import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { FiBriefcase, FiMenu, FiX, FiLogOut, FiGrid } from 'react-icons/fi'
import { useState } from 'react'
import './Navbar.css'

export default function Navbar() {
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const close = () => setOpen(false)

  const handleLogout = () => {
    logout()
    close()
    navigate('/')
  }

  return (
    <nav className="navbar">
      <div className="container flex-between">
        <Link to="/" className="navbar-brand" onClick={close}>
          <div className="brand-icon"><FiBriefcase size={18} /></div>
          <span>DG Jobs</span>
        </Link>

        <button className="nav-toggle" onClick={() => setOpen(!open)}>
          {open ? <FiX size={22} /> : <FiMenu size={22} />}
        </button>

        <div className={`nav-links ${open ? 'open' : ''}`}>
          <Link to="/" onClick={close}>Home</Link>
          <Link to="/jobs" onClick={close}>Browse Jobs</Link>

          <div className="nav-divider" />

          {user ? (
            <>
              <Link to="/dashboard" onClick={close}>
                <button className="btn-nav-outline"><FiGrid size={14} /> Dashboard</button>
              </Link>
              <button className="btn-nav-outline" onClick={handleLogout}>
                <FiLogOut size={14} /> Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" onClick={close}>
                <button className="btn-nav-outline">Sign In</button>
              </Link>
              <Link to="/register" onClick={close}>
                <button className="btn-nav-primary">Sign Up</button>
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}
