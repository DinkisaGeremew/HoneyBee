import { API_BASE } from '../services/config'
import { useEffect, useState, useRef } from 'react'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'
import toast from 'react-hot-toast'
import {
  FiUsers, FiBriefcase, FiFileText, FiEdit2, FiPlus,
  FiGrid, FiSettings, FiLogOut, FiMenu, FiX,
  FiTrash2, FiSearch, FiUserPlus, FiChevronDown, FiChevronUp,
  FiLock, FiImage, FiUpload
} from 'react-icons/fi'
import './AdminDashboard.css'

const ADM_JOB_SITES = ['On-Site', 'Remote', 'Hybrid']
const ADM_JOB_TYPES = ['Full-Time', 'Part-Time', 'Contract', 'Internship', 'Freelance', 'Volunteer']
const ADM_JOB_SECTORS = ['Technology', 'Marketing', 'Design', 'Finance', 'Healthcare', 'Education', 'Engineering', 'Sales', 'Legal', 'HR', 'Operations', 'Other']
const ADM_EDUCATION = ['High School', 'Diploma', "Bachelor's Degree", "Master's Degree", 'PhD', 'No Requirement']
const ADM_EXPERIENCE = ['No Experience', '1 Year', '2 Years', '3 Years', '4 Years', '5+ Years', '10+ Years']
const ADM_GENDERS = ['Any', 'Male', 'Female']
const ADM_COUNTRIES = ['Ethiopia', 'Kenya', 'Rwanda', 'Uganda']
const ADM_CITIES = {
  Ethiopia: ['Addis Ababa', 'Dire Dawa', 'Hawassa', 'Mekelle', 'Gondar', 'Bahir Dar', 'Holeta'],
  Kenya: ['Nairobi', 'Mombasa', 'Kisumu', 'Nakuru'],
  Rwanda: ['Kigali', 'Butare', 'Gisenyi'],
  Uganda: ['Kampala', 'Entebbe', 'Gulu'],
}
const ADM_SALARY_TYPES = ['Monthly', 'Weekly', 'Daily', 'Hourly', 'Per Project', 'Negotiable']
const ADM_CURRENCIES = ['ETB', 'USD', 'KES', 'RWF', 'UGX', 'EUR', 'GBP']
const ADM_SKILLS = ['JavaScript', 'React', 'Node.js', 'Python', 'Java', 'SQL', 'Excel', 'Communication', 'Leadership', 'Project Management', 'Marketing', 'Design', 'Sales', 'Accounting', 'Customer Service']

/* â”€â”€ Post Job Form â”€â”€ */
function PostJobForm({ onSuccess }) {
  const [loading, setLoading] = useState(false)
  const [skillInput, setSkillInput] = useState('')
  const [form, setForm] = useState({
    title: '', company: '', jobSite: '', jobType: '', category: '',
    education: '', experience: '', gender: '',
    deadline: '', vacancies: '', skills: [],
    description: '', country: '', city: '',
    workAddress: '', salaryType: '', salary: '', salaryCurrency: '',
    applyMethod: 'dashboard',
  })
  const set = f => e => setForm(p => ({ ...p, [f]: e.target.value }))
  const addSkill = skill => {
    if (!skill.trim() || form.skills.includes(skill) || form.skills.length >= 6) return
    setForm(p => ({ ...p, skills: [...p.skills, skill.trim()] }))
    setSkillInput('')
  }
  const removeSkill = skill => setForm(p => ({ ...p, skills: p.skills.filter(s => s !== skill) }))
  const handleSkillKey = e => { if (e.key === 'Enter') { e.preventDefault(); addSkill(skillInput) } }

  const submit = async e => {
    e.preventDefault()
    if (!form.title) return toast.error('Job title is required')
    if (!form.category) return toast.error('Job sector is required')
    if (!form.description) return toast.error('Job description is required')
    if (!form.country) return toast.error('Country is required')
    const deadline = form.deadline ? new Date(form.deadline) : new Date(Date.now() + 15 * 24 * 60 * 60 * 1000)
    const payload = { ...form, location: form.city ? form.city + ', ' + form.country : form.country, deadline, type: form.jobType || 'Full-Time' }
    setLoading(true)
    try {
      await api.post('/jobs', payload)
      toast.success('Job posted!')
      onSuccess()
    } catch (err) { toast.error(err.response?.data?.message || 'Failed') }
    setLoading(false)
  }

  const descLeft = 5000 - (form.description?.length || 0)

  return (
    <div style={{padding:0}}>
      <form onSubmit={submit}>

        <div className="pj-section">
          <h3 className="pj-section-title">Job Information</h3>
          <div className="grid-2">
            <div className="form-group">
              <label>Job Title <span style={{color:'var(--danger)'}}>*</span></label>
              <input value={form.title} onChange={set('title')} placeholder="e.g. Senior React Developer" required />
            </div>
            <div className="form-group">
              <label>Company <span style={{color:'var(--danger)'}}>*</span></label>
              <input value={form.company} onChange={set('company')} placeholder="Company name" required />
            </div>
          </div>
          <div className="pj-grid-3">
            <div className="form-group">
              <label>Job Site</label>
              <select value={form.jobSite} onChange={set('jobSite')}>
                <option value="">Select Job Site</option>
                {ADM_JOB_SITES.map(o => <option key={o}>{o}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Job Type</label>
              <select value={form.jobType} onChange={set('jobType')}>
                <option value="">Select Job Type</option>
                {ADM_JOB_TYPES.map(o => <option key={o}>{o}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Job Sector <span style={{color:'var(--danger)'}}>*</span></label>
              <select value={form.category} onChange={set('category')} required>
                <option value="">Select Job Sector</option>
                {ADM_JOB_SECTORS.map(o => <option key={o}>{o}</option>)}
              </select>
            </div>
          </div>
          <div className="pj-grid-3">
            <div className="form-group">
              <label>Educational Qualification <span style={{fontSize:'12px',color:'var(--gray-400)'}}>(optional)</span></label>
              <select value={form.education} onChange={set('education')}>
                <option value="">Select Education</option>
                {ADM_EDUCATION.map(o => <option key={o}>{o}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Experience Level</label>
              <select value={form.experience} onChange={set('experience')}>
                <option value="">Select Experience Level</option>
                {ADM_EXPERIENCE.map(o => <option key={o}>{o}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Gender Preference</label>
              <select value={form.gender} onChange={set('gender')}>
                <option value="">Select Gender</option>
                {ADM_GENDERS.map(o => <option key={o}>{o}</option>)}
              </select>
            </div>
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label>Job Deadline <span style={{fontSize:'12px',color:'var(--gray-400)'}}>(optional)</span></label>
              <input type="date" value={form.deadline} onChange={set('deadline')} />
              <span style={{fontSize:'12px',color:'var(--gray-400)',marginTop:'4px',display:'block'}}>Default: 15 days</span>
            </div>
            <div className="form-group">
              <label>Vacancies <span style={{fontSize:'12px',color:'var(--gray-400)'}}>(optional)</span></label>
              <input type="number" min={1} value={form.vacancies} onChange={set('vacancies')} placeholder="e.g. 3" />
            </div>
          </div>
          <div className="form-group">
            <label>Skills and Expertise <span style={{fontSize:'12px',color:'var(--gray-400)'}}>Max 6 ({6 - form.skills.length} left)</span></label>
            <div className="pj-skills-wrap">
              <input value={skillInput} onChange={e => setSkillInput(e.target.value)} onKeyDown={handleSkillKey} placeholder="Type a skill and press Enter" disabled={form.skills.length >= 6} />
              {skillInput && (
                <div className="pj-skills-drop">
                  {ADM_SKILLS.filter(s => s.toLowerCase().includes(skillInput.toLowerCase()) && !form.skills.includes(s)).slice(0, 6).map(s => (
                    <div key={s} className="pj-skills-item" onClick={() => addSkill(s)}>{s}</div>
                  ))}
                </div>
              )}
            </div>
            {form.skills.length > 0 && (
              <div className="pj-skills-tags">
                {form.skills.map(s => (
                  <span key={s} className="pj-skill-tag">{s} <button type="button" onClick={() => removeSkill(s)}><FiX size={11} /></button></span>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="pj-section">
          <h3 className="pj-section-title">Tell us about your job</h3>
          <div className="pj-tip"><span>Quick Tip!</span><span>Create a high quality job post to attract top talents on DG Jobs!</span></div>
          <div className="form-group">
            <label>Job Description <span style={{color:'var(--danger)'}}>*</span></label>
            <textarea rows={8} required maxLength={5000} value={form.description} onChange={set('description')} placeholder="Describe the role, responsibilities, requirements and benefits..." />
            <span style={{fontSize:'12px',color:'var(--gray-400)',marginTop:'4px',display:'block'}}>{descLeft} chars left</span>
          </div>
        </div>

        <div className="pj-section">
          <h3 className="pj-section-title">Work Location</h3>
          <div className="grid-2">
            <div className="form-group">
              <label>Country <span style={{color:'var(--danger)'}}>*</span></label>
              <select value={form.country} onChange={e => setForm(p => ({ ...p, country: e.target.value, city: '' }))} required>
                <option value="">Select Country</option>
                {ADM_COUNTRIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>City</label>
              <select value={form.city} onChange={set('city')} disabled={!form.country}>
                <option value="">Select City</option>
                {(ADM_CITIES[form.country] || []).map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div className="form-group">
            <label>Work Address <span style={{fontSize:'12px',color:'var(--gray-400)'}}>(optional)</span></label>
            <input value={form.workAddress} onChange={set('workAddress')} placeholder="e.g. Bole Road, Building 5" />
          </div>
        </div>

        <div className="pj-section">
          <h3 className="pj-section-title">Salary Information</h3>
          <div className="pj-tip"><span>Quick Tip!</span><span>Job posts with salaries see up to 3x more applications.</span></div>
          <div className="pj-grid-3">
            <div className="form-group">
              <label>Salary / Compensation Type</label>
              <select value={form.salaryType} onChange={set('salaryType')}>
                <option value="">Select Compensation Type</option>
                {ADM_SALARY_TYPES.map(o => <option key={o}>{o}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Amount <span style={{fontSize:'12px',color:'var(--gray-400)'}}>(optional)</span></label>
              <input value={form.salary} onChange={set('salary')} placeholder="e.g. 25,000" />
            </div>
            <div className="form-group">
              <label>Currency</label>
              <select value={form.salaryCurrency} onChange={set('salaryCurrency')}>
                <option value="">Select currency</option>
                {ADM_CURRENCIES.map(o => <option key={o}>{o}</option>)}
              </select>
            </div>
          </div>
        </div>

        <div className="pj-actions">
          <button type="button" className="btn btn-ghost btn-lg" onClick={() => onSuccess()}>Go Back</button>
          <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>{loading ? 'Posting...' : 'Continue'}</button>
        </div>

      </form>
    </div>
  )
}

/* â”€â”€ Add User Form â”€â”€ */
function AddUserForm({ onSuccess }) {
  const [form, setForm] = useState({ name:'', email:'', password:'', role:'user' })
  const [loading, setLoading] = useState(false)
  const set = f => e => setForm(p => ({ ...p, [f]: e.target.value }))

  const submit = async e => {
    e.preventDefault()
    setLoading(true)
    try {
      await api.post('/auth/register', form)
      toast.success('User added!')
      setForm({ name:'', email:'', password:'', role:'user' })
      onSuccess()
    } catch (err) { toast.error(err.response?.data?.message || 'Failed') }
    setLoading(false)
  }

  return (
    <div className="adm-card">
      <div className="adm-card-header"><h2>Add User</h2></div>
      <form onSubmit={submit} style={{ maxWidth: 480 }}>
        <div className="form-group"><label>Full Name *</label><input required value={form.name} onChange={set('name')} placeholder="John Doe" /></div>
        <div className="form-group"><label>Email *</label><input type="email" required value={form.email} onChange={set('email')} placeholder="user@example.com" /></div>
        <div className="form-group"><label>Password *</label><input type="password" required minLength={6} value={form.password} onChange={set('password')} placeholder="Min 6 characters" /></div>
        <div className="form-group">
          <label>Role *</label>
          <select value={form.role} onChange={set('role')}>
            <option value="user">Job Seeker</option>
            <option value="admin">Admin</option>
          </select>
        </div>
        <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Adding...' : 'Add User'}</button>
      </form>
    </div>
  )
}

/* â”€â”€ Add Company Form â”€â”€ */
const industries = ['Technology','Finance','Healthcare','Education','Marketing','Engineering','Design','Sales','Manufacturing','Retail','Other']

function AddCompanyForm({ onSuccess }) {
  const [form, setForm] = useState({ name:'', email:'', password:'', role:'company', companyName:'', industry:'' })
  const [loading, setLoading] = useState(false)
  const set = f => e => setForm(p => ({ ...p, [f]: e.target.value }))

  const submit = async e => {
    e.preventDefault()
    setLoading(true)
    try {
      await api.post('/auth/register', form)
      toast.success('Company account added!')
      setForm({ name:'', email:'', password:'', role:'company', companyName:'', industry:'' })
      onSuccess()
    } catch (err) { toast.error(err.response?.data?.message || 'Failed') }
    setLoading(false)
  }

  return (
    <div className="adm-card">
      <div className="adm-card-header"><h2>Add Company</h2></div>
      <form onSubmit={submit} style={{ maxWidth: 480 }}>
        <div className="form-group"><label>Contact Name *</label><input required value={form.name} onChange={set('name')} placeholder="HR Manager name" /></div>
        <div className="form-group"><label>Company Name *</label><input required value={form.companyName} onChange={set('companyName')} placeholder="e.g. Acme Corp" /></div>
        <div className="form-group">
          <label>Industry *</label>
          <select required value={form.industry} onChange={set('industry')}>
            <option value="">Select industry</option>
            {industries.map(i => <option key={i} value={i}>{i}</option>)}
          </select>
        </div>
        <div className="form-group"><label>Email *</label><input type="email" required value={form.email} onChange={set('email')} placeholder="company@example.com" /></div>
        <div className="form-group"><label>Password *</label><input type="password" required minLength={6} value={form.password} onChange={set('password')} placeholder="Min 6 characters" /></div>
        <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Adding...' : 'Add Company'}</button>
      </form>
    </div>
  )
}

function AddPrivateClientForm({ onSuccess }) {
  const [form, setForm] = useState({ name:'', email:'', password:'', role:'private_client', companyName:'', industry:'' })
  const [loading, setLoading] = useState(false)
  const set = f => e => setForm(p => ({ ...p, [f]: e.target.value }))

  const submit = async e => {
    e.preventDefault()
    setLoading(true)
    try {
      await api.post('/auth/register', form)
      toast.success('Private Client account added!')
      setForm({ name:'', email:'', password:'', role:'private_client', companyName:'', industry:'' })
      onSuccess()
    } catch (err) { toast.error(err.response?.data?.message || 'Failed') }
    setLoading(false)
  }

  return (
    <div className="adm-card">
      <div className="adm-card-header"><h2>Add Private Client</h2></div>
      <form onSubmit={submit} style={{ maxWidth: 480 }}>
        <div className="form-group"><label>Full Name *</label><input required value={form.name} onChange={set('name')} placeholder="Client name" /></div>
        <div className="form-group"><label>Organization Name *</label><input required value={form.companyName} onChange={set('companyName')} placeholder="e.g. Private Org" /></div>
        <div className="form-group">
          <label>Industry *</label>
          <select required value={form.industry} onChange={set('industry')}>
            <option value="">Select industry</option>
            {industries.map(i => <option key={i} value={i}>{i}</option>)}
          </select>
        </div>
        <div className="form-group"><label>Email *</label><input type="email" required value={form.email} onChange={set('email')} placeholder="client@example.com" /></div>
        <div className="form-group"><label>Password *</label><input type="password" required minLength={6} value={form.password} onChange={set('password')} placeholder="Min 6 characters" /></div>
        <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Adding...' : 'Add Private Client'}</button>
      </form>
    </div>
  )
}

/* â”€â”€ Admin Change Password â”€â”€ */
function AdminChangePasswordPanel() {
  const [form, setForm] = useState({ current:'', newPass:'', confirm:'' })
  const [loading, setLoading] = useState(false)
  const set = f => e => setForm(p => ({ ...p, [f]: e.target.value }))

  const submit = async e => {
    e.preventDefault()
    if (form.newPass !== form.confirm) return toast.error('Passwords do not match')
    if (form.newPass.length < 6) return toast.error('Min 6 characters')
    setLoading(true)
    try {
      await api.put('/auth/change-password', { currentPassword: form.current, newPassword: form.newPass })
      toast.success('Password changed!')
      setForm({ current:'', newPass:'', confirm:'' })
    } catch (err) { toast.error(err.response?.data?.message || 'Failed') }
    setLoading(false)
  }

  return (
    <div className="adm-card">
      <div className="adm-card-header"><h2>Change Password</h2></div>
      <form onSubmit={submit} style={{ maxWidth: 420 }}>
        <div className="form-group"><label>Current Password</label><input type="password" required value={form.current} onChange={set('current')} placeholder="â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢" /></div>
        <div className="form-group"><label>New Password</label><input type="password" required minLength={6} value={form.newPass} onChange={set('newPass')} placeholder="Min 6 characters" /></div>
        <div className="form-group"><label>Confirm New Password</label><input type="password" required value={form.confirm} onChange={set('confirm')} placeholder="Repeat new password" /></div>
        <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Saving...' : 'Update Password'}</button>
      </form>
    </div>
  )
}

/* â”€â”€ Admin Profile Picture â”€â”€ */
function AdminProfilePicturePanel({ user, onAvatarUpdate }) {
  const { updateUser } = useAuth()
  const fileRef = useRef()
  const [preview, setPreview] = useState(user?.avatar ? `${API_BASE}${user.avatar}` : null)
  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleFile = e => {
    const f = e.target.files[0]
    if (!f) return
    setFile(f)
    setPreview(URL.createObjectURL(f))
  }

  const submit = async e => {
    e.preventDefault()
    if (!file) return toast.error('Please select an image')
    setLoading(true)
    try {
      const fd = new FormData()
      fd.append('avatar', file)
      const { data } = await api.put('/auth/avatar', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      const fullUrl = `${API_BASE}${data.avatar}`
      setPreview(fullUrl)
      updateUser({ avatar: data.avatar })
      onAvatarUpdate(fullUrl)
      toast.success('Profile picture updated!')
    } catch (err) { toast.error(err.response?.data?.message || 'Failed') }
    setLoading(false)
  }

  return (
    <div className="adm-card">
      <div className="adm-card-header"><h2>Profile Picture</h2></div>
      <form onSubmit={submit}>
        <div className="avatar-upload-area">
          <div className="avatar-preview">
            {preview ? <img src={preview} alt="avatar" /> : <span>{user?.name?.charAt(0).toUpperCase()}</span>}
          </div>
          <div className="avatar-upload-actions">
            <button type="button" className="btn btn-outline" onClick={() => fileRef.current.click()}>
              <FiUpload size={15} /> Choose Photo
            </button>
            {file && <span className="logo-filename">{file.name}</span>}
            <p className="avatar-hint">JPG, PNG or GIF. Max 2MB.</p>
          </div>
        </div>
        <input ref={fileRef} type="file" accept="image/*" style={{ display:'none' }} onChange={handleFile} />
        <button type="submit" className="btn btn-primary mt-2" disabled={loading}>{loading ? 'Uploading...' : 'Save Photo'}</button>
      </form>
    </div>
  )
}

/* â”€â”€ Main Component â”€â”€ */
export default function AdminDashboard() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [stats, setStats]       = useState({ users: 0, jobs: 0, applications: 0 })
  const [users, setUsers]       = useState([])
  const [jobs, setJobs]         = useState([])
  const [activeTab, setActiveTab] = useState('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [search, setSearch]     = useState('')
  const [usersOpen, setUsersOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [avatarUrl, setAvatarUrl] = useState(
    user?.avatar ? `${API_BASE}${user.avatar}` : null
  )

  const fetchAll = () => {
    api.get('/admin/stats').then(r => setStats(r.data)).catch(() => {})
    api.get('/admin/users').then(r => setUsers(r.data)).catch(() => {})
    api.get('/admin/jobs').then(r => setJobs(r.data)).catch(() => {})
  }

  useEffect(() => { fetchAll() }, [])

  const handleLogout = () => { logout(); navigate('/login') }

  const deleteJob = async (id) => {
    if (!window.confirm('Delete this job?')) return
    try {
      await api.delete(`/jobs/${id}`)
      setJobs(j => j.filter(x => x._id !== id))
      toast.success('Job deleted')
    } catch { toast.error('Failed to delete') }
  }

  const toggleFlag = async (id, flag) => {
    try {
      const { data } = await api.put(`/jobs/${id}/flag/${flag}`)
      setJobs(prev => prev.map(j => j._id === id ? { ...j, [flag]: data[flag] } : j))
      toast.success(`${flag === 'isFeatured' ? 'Featured' : 'Urgent'} toggled`)
    } catch { toast.error('Failed') }
  }

  const navItems = [
    { id: 'dashboard',     icon: <FiGrid size={18} />,      label: 'Dashboard' },
    { id: 'post-job',      icon: <FiPlus size={18} />,      label: 'Post Jobs' },
    { id: 'posted-jobs',   icon: <FiBriefcase size={18} />, label: 'Posted Jobs' },
    { id: 'manage-users',  icon: <FiUsers size={18} />,     label: 'Manage Users' },
    { id: 'settings',      icon: <FiSettings size={18} />,  label: 'Settings' },
  ]

  const filteredUsers = users.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  )
  const filteredJobs = jobs.filter(j =>
    j.title.toLowerCase().includes(search.toLowerCase()) ||
    j.company.toLowerCase().includes(search.toLowerCase())
  )

  const renderContent = () => {
    if (activeTab === 'post-job') return (
      <PostJobForm onSuccess={() => { setActiveTab('posted-jobs'); fetchAll() }} />
    )

    if (activeTab === 'posted-jobs') return (
      <div className="adm-card">
        <div className="adm-card-header">
          <h2>Posted Jobs ({jobs.length})</h2>
          <div className="adm-search">
            <FiSearch size={14} />
            <input placeholder="Search jobs..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        </div>
        <div className="adm-table-wrap">
          <table className="admin-table">
            <thead><tr><th>Title</th><th>Company</th><th>Location</th><th>Flags</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {filteredJobs.map(j => (
                <tr key={j._id}>
                  <td><strong>{j.title}</strong></td>
                  <td>{j.company}</td>
                  <td>{j.location}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '4px' }}>
                      <button
                        className={`btn btn-sm ${j.isFeatured ? 'btn-primary' : 'btn-outline'}`}
                        style={{ fontSize: '11px', padding: '2px 8px' }}
                        onClick={() => toggleFlag(j._id, 'isFeatured')}
                        title="Toggle Featured">
                        â­
                      </button>
                      <button
                        className={`btn btn-sm ${j.isUrgent ? 'btn-danger' : 'btn-outline'}`}
                        style={{ fontSize: '11px', padding: '2px 8px' }}
                        onClick={() => toggleFlag(j._id, 'isUrgent')}
                        title="Toggle Urgent">
                        ðŸ”¥
                      </button>
                    </div>
                  </td>
                  <td><span className={`badge ${j.isActive ? 'badge-success' : 'badge-danger'}`}>{j.isActive ? 'Active' : 'Closed'}</span></td>
                  <td className="adm-actions-cell">
                    <button className="btn btn-outline btn-sm" onClick={() => navigate(`/admin/edit-job/${j._id}`)}>
                      <FiEdit2 size={13} /> Edit
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={() => deleteJob(j._id)}>
                      <FiTrash2 size={13} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    )

    if (activeTab === 'add-user')    return <AddUserForm    onSuccess={() => { fetchAll(); setActiveTab('manage-users') }} />
    if (activeTab === 'add-company') return <AddCompanyForm onSuccess={() => { fetchAll(); setActiveTab('manage-users') }} />
    if (activeTab === 'add-private-client') return <AddPrivateClientForm onSuccess={() => { fetchAll(); setActiveTab('manage-users') }} />

    if (activeTab === 'manage-users') return (
      <div className="adm-card">
        <div className="adm-card-header">
          <h2>Manage Users ({users.length})</h2>
          <div className="adm-search">
            <FiSearch size={14} />
            <input placeholder="Search users..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        </div>
        <div className="adm-table-wrap">
          <table className="admin-table">
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th></tr></thead>
            <tbody>
              {filteredUsers.map(u => (
                <tr key={u._id}>
                  <td>
                    <div className="adm-user-cell">
                      <div className="adm-user-avatar">{u.name?.charAt(0).toUpperCase()}</div>
                      <strong>{u.name}</strong>
                    </div>
                  </td>
                  <td>{u.email}</td>
                  <td><span className={`badge badge-${u.role === 'admin' ? 'danger' : u.role === 'company' ? 'primary' : 'gray'}`}>{u.role}</span></td>
                  <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    )

    if (activeTab === 'adm-change-password') return <AdminChangePasswordPanel />
    if (activeTab === 'adm-profile-picture') return <AdminProfilePicturePanel user={user} onAvatarUpdate={setAvatarUrl} />

    if (activeTab === 'settings') return (
      <div className="adm-card">
        <div className="adm-card-header"><h2>Settings</h2></div>
        <div className="settings-info">
          <div className="settings-row"><span>Name</span><strong>{user.name}</strong></div>
          <div className="settings-row"><span>Email</span><strong>{user.email}</strong></div>
          <div className="settings-row"><span>Role</span><span className="badge badge-danger">admin</span></div>
        </div>
      </div>
    )

    // Dashboard overview
    return (
      <>
        <div className="adm-stats">
          <div className="adm-stat-card">
            <div className="adm-stat-icon" style={{background:'var(--primary-light)',color:'var(--primary)'}}>
              <FiUsers size={22} />
            </div>
            <div>
              <div className="adm-stat-num">{stats.users}</div>
              <div className="adm-stat-label">Total Users</div>
            </div>
          </div>
          <div className="adm-stat-card">
            <div className="adm-stat-icon" style={{background:'var(--accent-light)',color:'var(--accent)'}}>
              <FiBriefcase size={22} />
            </div>
            <div>
              <div className="adm-stat-num">{stats.jobs}</div>
              <div className="adm-stat-label">Total Jobs</div>
            </div>
          </div>
          <div className="adm-stat-card">
            <div className="adm-stat-icon" style={{background:'#d1fae5',color:'#059669'}}>
              <FiFileText size={22} />
            </div>
            <div>
              <div className="adm-stat-num">{stats.applications}</div>
              <div className="adm-stat-label">Applications</div>
            </div>
          </div>
        </div>

        {/* Recent jobs */}
        <div className="adm-card">
          <div className="adm-card-header">
            <h2>Recent Jobs</h2>
            <button className="btn btn-outline btn-sm" onClick={() => setActiveTab('posted-jobs')}>View All</button>
          </div>
          <table className="admin-table">
            <thead><tr><th>Title</th><th>Company</th><th>Status</th></tr></thead>
            <tbody>
              {jobs.slice(0, 5).map(j => (
                <tr key={j._id}>
                  <td>{j.title}</td>
                  <td>{j.company}</td>
                  <td><span className={`badge ${j.isActive ? 'badge-success' : 'badge-danger'}`}>{j.isActive ? 'Active' : 'Closed'}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Recent users */}
        <div className="adm-card mt-2">
          <div className="adm-card-header">
            <h2>Recent Users</h2>
            <button className="btn btn-outline btn-sm" onClick={() => setActiveTab('manage-users')}>View All</button>
          </div>
          <table className="admin-table">
            <thead><tr><th>Name</th><th>Email</th><th>Role</th></tr></thead>
            <tbody>
              {users.slice(0, 5).map(u => (
                <tr key={u._id}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td><span className={`badge badge-${u.role === 'admin' ? 'danger' : u.role === 'company' ? 'primary' : 'gray'}`}>{u.role}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </>
    )
  }

  return (
    <div className="adm-page">
      {sidebarOpen && <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />}

      {/* Sidebar */}
      <aside className={`adm-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-profile">
          <div className="sidebar-avatar">
            {avatarUrl
              ? <img src={avatarUrl} alt="avatar" style={{width:'100%',height:'100%',objectFit:'cover',borderRadius:'12px'}} />
              : user?.name?.charAt(0).toUpperCase()}
          </div>
          <div className="sidebar-profile-info">
            <p className="sidebar-name">{user?.name}</p>
            <span className="badge badge-danger" style={{fontSize:'11px'}}>admin</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          {navItems.map(item => {
            if (item.id === 'manage-users') return (
              <div key="users-group">
                <button
                  className={`sidebar-link ${['manage-users','add-user','add-company','add-private-client'].includes(activeTab) ? 'active' : ''}`}
                  onClick={() => { setUsersOpen(o => !o); setActiveTab('manage-users'); setSearch(''); setSidebarOpen(false) }}>
                  <FiUsers size={18} /> Manage Users
                  <span className="sidebar-chevron">{usersOpen ? <FiChevronUp size={14}/> : <FiChevronDown size={14}/>}</span>
                </button>
                {usersOpen && (
                  <div className="sidebar-sub">
                    <button className={`sidebar-sub-link ${activeTab === 'add-user' ? 'active' : ''}`}
                      onClick={() => { setActiveTab('add-user'); setSidebarOpen(false) }}>
                      <FiUserPlus size={14} /> Add User
                    </button>
                    <button className={`sidebar-sub-link ${activeTab === 'add-company' ? 'active' : ''}`}
                      onClick={() => { setActiveTab('add-company'); setSidebarOpen(false) }}>
                      <FiBriefcase size={14} /> Add Company
                    </button>
                    <button className={`sidebar-sub-link ${activeTab === 'add-private-client' ? 'active' : ''}`}
                      onClick={() => { setActiveTab('add-private-client'); setSidebarOpen(false) }}>
                      <FiLock size={14} /> Add Private Client
                    </button>
                  </div>
                )}
              </div>
            )
            if (item.id === 'settings') return (
              <div key="settings-group">
                <button
                  className={`sidebar-link ${['settings','adm-change-password','adm-profile-picture'].includes(activeTab) ? 'active' : ''}`}
                  onClick={() => { setSettingsOpen(o => !o); setActiveTab('settings'); setSidebarOpen(false) }}>
                  <FiSettings size={18} /> Settings
                  <span className="sidebar-chevron">{settingsOpen ? <FiChevronUp size={14}/> : <FiChevronDown size={14}/>}</span>
                </button>
                {settingsOpen && (
                  <div className="sidebar-sub">
                    <button className={`sidebar-sub-link ${activeTab === 'adm-change-password' ? 'active' : ''}`}
                      onClick={() => { setActiveTab('adm-change-password'); setSidebarOpen(false) }}>
                      <FiLock size={14} /> Change Password
                    </button>
                    <button className={`sidebar-sub-link ${activeTab === 'adm-profile-picture' ? 'active' : ''}`}
                      onClick={() => { setActiveTab('adm-profile-picture'); setSidebarOpen(false) }}>
                      <FiImage size={14} /> Profile Picture
                    </button>
                  </div>
                )}
              </div>
            )
            return (
              <button key={item.id}
                className={`sidebar-link ${activeTab === item.id ? 'active' : ''}`}
                onClick={() => { setActiveTab(item.id); setSearch(''); setSidebarOpen(false) }}>
                {item.icon} {item.label}
              </button>
            )
          })}
        </nav>

        <button className="sidebar-logout" onClick={handleLogout}>
          <FiLogOut size={18} /> Logout
        </button>
      </aside>

      {/* Main */}
      <div className="adm-main">
        <div className="adm-topbar">
          <button className="sidebar-toggle" onClick={() => setSidebarOpen(o => !o)}>
            {sidebarOpen ? <FiX size={22} /> : <FiMenu size={22} />}
          </button>
          <h2 className="adm-topbar-title">
            {activeTab === 'add-user' ? 'Add User' :
             activeTab === 'add-company' ? 'Add Company' :
             activeTab === 'add-private-client' ? 'Add Private Client' :
             activeTab === 'adm-change-password' ? 'Change Password' :
             activeTab === 'adm-profile-picture' ? 'Profile Picture' :
             navItems.find(n => n.id === activeTab)?.label || 'Dashboard'}
          </h2>
        </div>

        <div className="adm-content">
          {renderContent()}
        </div>
      </div>
    </div>
  )
}


