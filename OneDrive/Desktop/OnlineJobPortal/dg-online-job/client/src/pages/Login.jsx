import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import { FiBriefcase } from 'react-icons/fi'
import './Auth.css'

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const { data } = await api.post('/auth/login', form)
      login(data)
      toast.success(`Welcome back, ${data.name}!`)
      navigate(data.role === 'admin' ? '/admin' : '/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed')
    }
    setLoading(false)
  }

  return (
    <div className="auth-page">
      <div className="auth-wrap">
        <div className="auth-side">
          <div className="auth-side-content">
            <div className="auth-side-logo">
              <div className="logo-icon"><FiBriefcase size={20} /></div>
              <span>DG Jobs</span>
            </div>
            <h2>Welcome back to your career hub</h2>
            <p>Sign in to access thousands of job opportunities and manage your applications.</p>
            <div className="auth-perks">
              <div className="auth-perk"><div className="perk-dot" />Browse 10,000+ job listings</div>
              <div className="auth-perk"><div className="perk-dot" />Track your applications</div>
              <div className="auth-perk"><div className="perk-dot" />Connect with top companies</div>
            </div>
          </div>
        </div>

        <div className="auth-form-side">
          <h2>Sign In</h2>
          <p className="auth-sub">Enter your credentials to continue</p>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Email Address</label>
              <input type="email" placeholder="you@example.com" required
                value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input type="password" placeholder="••••••••" required
                value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
            </div>
            <button className="btn btn-primary btn-block btn-lg" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="auth-footer">
            Don't have an account? <Link to="/register">Create one free</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
