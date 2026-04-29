import { useState, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import { FiBriefcase, FiUpload } from 'react-icons/fi'
import './Auth.css'

const industries = [
  'Technology', 'Finance', 'Healthcare', 'Education', 'Marketing',
  'Engineering', 'Design', 'Sales', 'Manufacturing', 'Retail', 'Other',
]

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'user', companyName: '', industry: '' })
  const [logoFile, setLogoFile] = useState(null)
  const [logoPreview, setLogoPreview] = useState(null)
  const [loading, setLoading] = useState(false)
  const fileRef = useRef()
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleLogo = (e) => {
    const file = e.target.files[0]
    if (!file) return
    setLogoFile(file)
    setLogoPreview(URL.createObjectURL(file))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      let data
      if (form.role === 'company') {
        const fd = new FormData()
        Object.entries(form).forEach(([k, v]) => fd.append(k, v))
        if (logoFile) fd.append('companyLogo', logoFile)
        const res = await api.post('/auth/register', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
        data = res.data
      } else {
        const res = await api.post('/auth/register', form)
        data = res.data
      }
      login(data)
      toast.success('Account created!')
      navigate('/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed')
    }
    setLoading(false)
  }

  const isCompany = form.role === 'company' || form.role === 'private_client'

  return (
    <div className="auth-page">
      <div className="auth-wrap">
        <div className="auth-side">
          <div className="auth-side-content">
            <div className="auth-side-logo">
              <div className="logo-icon"><FiBriefcase size={20} /></div>
              <span>DG Jobs</span>
            </div>
            <h2>Start your career journey today</h2>
            <p>Join thousands of professionals who found their dream job through DG Jobs.</p>
            <div className="auth-perks">
              <div className="auth-perk"><div className="perk-dot" />Free to join, always</div>
              <div className="auth-perk"><div className="perk-dot" />Apply to jobs instantly</div>
              <div className="auth-perk"><div className="perk-dot" />Get hired faster</div>
            </div>
          </div>
        </div>

        <div className="auth-form-side">
          <h2>Create Account</h2>
          <p className="auth-sub">Join thousands of professionals</p>

          <div className="role-selector">
            <div className={`role-option ${form.role === 'user' ? 'active' : ''}`} onClick={() => setForm({ ...form, role: 'user' })}>
              <div className="role-icon">🔍</div>
              <div className="role-label">Job Seeker</div>
            </div>
            <div className={`role-option ${form.role === 'company' ? 'active' : ''}`} onClick={() => setForm({ ...form, role: 'company' })}>
              <div className="role-icon">🏢</div>
              <div className="role-label">Employer</div>
            </div>
            <div className={`role-option ${form.role === 'private_client' ? 'active' : ''}`} onClick={() => setForm({ ...form, role: 'private_client' })}>
              <div className="role-icon">🔒</div>
              <div className="role-label">Private Client</div>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Full Name</label>
              <input placeholder="John Doe" required
                value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Email Address</label>
              <input type="email" placeholder="you@example.com" required
                value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input type="password" placeholder="Min 6 characters" required minLength={6}
                value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
            </div>

            {isCompany && (
              <>
                <div className="form-group">
                  <label>Company Name</label>
                  <input placeholder="e.g. Acme Corp" required
                    value={form.companyName} onChange={e => setForm({ ...form, companyName: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Industry</label>
                  <select value={form.industry} onChange={e => setForm({ ...form, industry: e.target.value })} required>
                    <option value="">Select industry</option>
                    {industries.map(i => <option key={i} value={i}>{i}</option>)}
                  </select>
                </div>
                {form.role === 'company' && (
                  <div className="form-group">
                    <label>Company Logo</label>
                    <div className="logo-upload-row">
                      {logoPreview && (
                        <img src={logoPreview} alt="Logo preview" className="logo-preview" />
                      )}
                      <button type="button" className="btn btn-outline btn-sm logo-upload-btn"
                        onClick={() => fileRef.current.click()}>
                        <FiUpload size={14} /> {logoFile ? 'Change Logo' : 'Browse Logo'}
                      </button>
                      {logoFile && <span className="logo-filename">{logoFile.name}</span>}
                    </div>
                    <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleLogo} />
                  </div>
                )}
              </>
            )}

            <button className="btn btn-primary btn-block btn-lg" disabled={loading}>
              {loading ? 'Creating...' : 'Create Account'}
            </button>
          </form>

          <p className="auth-footer">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
