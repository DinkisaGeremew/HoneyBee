import { API_BASE } from '../services/config'
import { useEffect, useState, useRef } from 'react'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  FiBriefcase, FiFileText, FiPlus, FiClock,
  FiCheckCircle, FiXCircle, FiEye, FiSettings,
  FiLogOut, FiGrid, FiSearch, FiMenu, FiX,
  FiLock, FiImage, FiChevronDown, FiChevronUp, FiUpload
} from 'react-icons/fi'
import './Dashboard.css'

const statusColors = { pending:'badge-warning', reviewed:'badge-primary', accepted:'badge-success', rejected:'badge-danger' }
const statusIcons  = { pending:<FiClock size={13}/>, reviewed:<FiEye size={13}/>, accepted:<FiCheckCircle size={13}/>, rejected:<FiXCircle size={13}/> }

const cats = ['Technology', 'Marketing', 'Design', 'Finance', 'Healthcare', 'Education', 'Engineering', 'Sales', 'Legal', 'HR', 'Operations', 'Other']

const JOB_SITES = ['On-Site', 'Remote', 'Hybrid']
const JOB_TYPES = ['Full-Time', 'Part-Time', 'Contract', 'Internship', 'Freelance', 'Volunteer']
const JOB_SECTORS = ['Technology', 'Marketing', 'Design', 'Finance', 'Healthcare', 'Education', 'Engineering', 'Sales', 'Legal', 'HR', 'Operations', 'Other']
const EDUCATION = ['High School', 'Diploma', "Bachelor's Degree", "Master's Degree", 'PhD', 'No Requirement']
const EXPERIENCE = ['No Experience', '1 Year', '2 Years', '3 Years', '4 Years', '5+ Years', '10+ Years']
const GENDERS = ['Any', 'Male', 'Female']
const COUNTRIES = ['Ethiopia', 'Kenya', 'Rwanda', 'Uganda']
const CITIES = {
  Ethiopia: ['Addis Ababa', 'Dire Dawa', 'Hawassa', 'Mekelle', 'Gondar', 'Bahir Dar', 'Holeta'],
  Kenya: ['Nairobi', 'Mombasa', 'Kisumu', 'Nakuru'],
  Rwanda: ['Kigali', 'Butare', 'Gisenyi'],
  Uganda: ['Kampala', 'Entebbe', 'Gulu'],
}
const SALARY_TYPES = ['Monthly', 'Weekly', 'Daily', 'Hourly', 'Per Project', 'Negotiable']
const SALARY_CURRENCIES = ['ETB', 'USD', 'KES', 'RWF', 'UGX', 'EUR', 'GBP']
const ALL_SKILLS = ['JavaScript', 'React', 'Node.js', 'Python', 'Java', 'SQL', 'Excel', 'Communication', 'Leadership', 'Project Management', 'Marketing', 'Design', 'Sales', 'Accounting', 'Customer Service']

function PostJobForm({ user, onSuccess }) {
  const [loading, setLoading] = useState(false)
  const [skillInput, setSkillInput] = useState('')
  const [form, setForm] = useState({
    title: '', jobSite: '', jobType: '', category: '',
    education: '', experience: '', gender: '',
    deadline: '', vacancies: '', skills: [],
    description: '', country: '', city: '',
    workAddress: '', salaryType: '', salary: '',
    salaryCurrency: '', company: user?.companyName || '',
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
    <div className="dash-card" style={{padding:0, border:'none', background:'transparent', boxShadow:'none'}}>
      <form onSubmit={submit}>

        <div className="pj-section">
          <h3 className="pj-section-title">Job Information</h3>
          <div className="form-group">
            <label>Job Title <span style={{color:'var(--danger)'}}>*</span></label>
            <input value={form.title} onChange={set('title')} placeholder="e.g. Senior React Developer" required />
          </div>
          <div className="pj-grid-3">
            <div className="form-group">
              <label>Job Site</label>
              <select value={form.jobSite} onChange={set('jobSite')}>
                <option value="">Select Job Site</option>
                {JOB_SITES.map(o => <option key={o}>{o}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Job Type</label>
              <select value={form.jobType} onChange={set('jobType')}>
                <option value="">Select Job Type</option>
                {JOB_TYPES.map(o => <option key={o}>{o}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Job Sector <span style={{color:'var(--danger)'}}>*</span></label>
              <select value={form.category} onChange={set('category')} required>
                <option value="">Select Job Sector</option>
                {JOB_SECTORS.map(o => <option key={o}>{o}</option>)}
              </select>
            </div>
          </div>
          <div className="pj-grid-3">
            <div className="form-group">
              <label>Educational Qualification <span style={{fontSize:'12px',color:'var(--gray-400)'}}>(optional)</span></label>
              <select value={form.education} onChange={set('education')}>
                <option value="">Select Education</option>
                {EDUCATION.map(o => <option key={o}>{o}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Experience Level</label>
              <select value={form.experience} onChange={set('experience')}>
                <option value="">Select Experience Level</option>
                {EXPERIENCE.map(o => <option key={o}>{o}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Gender Preference</label>
              <select value={form.gender} onChange={set('gender')}>
                <option value="">Select Gender</option>
                {GENDERS.map(o => <option key={o}>{o}</option>)}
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
                  {ALL_SKILLS.filter(s => s.toLowerCase().includes(skillInput.toLowerCase()) && !form.skills.includes(s)).slice(0, 6).map(s => (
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
                {COUNTRIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>City</label>
              <select value={form.city} onChange={set('city')} disabled={!form.country}>
                <option value="">Select City</option>
                {(CITIES[form.country] || []).map(c => <option key={c}>{c}</option>)}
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
                {SALARY_TYPES.map(o => <option key={o}>{o}</option>)}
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
                {SALARY_CURRENCIES.map(o => <option key={o}>{o}</option>)}
              </select>
            </div>
          </div>
        </div>

        <div className="pj-actions">
          <button type="button" className="btn btn-ghost btn-lg" disabled={loading} onClick={() => onSuccess()}>Go Back</button>
          <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>{loading ? 'Posting...' : 'Continue'}</button>
        </div>

      </form>
    </div>
  )
}

function ResumeUploadPanel() {
  const { user, updateUser } = useAuth()
  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const fileRef = useRef()

  const handleUpload = async (e) => {
    e.preventDefault()
    if (!file) return toast.error('Select a file first')
    const fd = new FormData()
    fd.append('resume', file)
    setLoading(true)
    try {
      const { data } = await api.put('/auth/resume', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      updateUser({ resume: data.resume })
      toast.success('Resume uploaded!')
      setFile(null)
    } catch { toast.error('Upload failed') }
    setLoading(false)
  }

  return (
    <div className="dash-card">
      <div className="dash-card-header"><h2>Upload Resume / CV</h2></div>
      {user?.resume && (
        <div className="resume-current">
          <span>ðŸ“„ Current CV on file</span>
          <a href={`${API_BASE}${user.resume}`} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm">View</a>
        </div>
      )}
      <form onSubmit={handleUpload}>
        <div className="form-group">
          <label>Upload New Resume (PDF, DOC, DOCX â€” max 5MB)</label>
          <div className="resume-upload-row">
            <button type="button" className="btn btn-outline" onClick={() => fileRef.current.click()}>
              <FiUpload size={14} /> {file ? file.name : 'Choose File'}
            </button>
          </div>
          <input ref={fileRef} type="file" accept=".pdf,.doc,.docx" style={{ display: 'none' }} onChange={e => setFile(e.target.files[0])} />
        </div>
        <button type="submit" className="btn btn-primary" disabled={loading || !file}>
          {loading ? 'Uploading...' : 'Upload Resume'}
        </button>
      </form>
    </div>
  )
}

function SavedJobsPanel() {
  const { user, updateUser } = useAuth()
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchSaved = async () => {
    try {
      const { data } = await api.get('/auth/saved-jobs')
      setJobs(data)
    } catch { setJobs([]) }
    setLoading(false)
  }

  useEffect(() => { fetchSaved() }, [])

  const handleUnsave = async (jobId) => {
    try {
      const { data } = await api.post(`/auth/save-job/${jobId}`)
      updateUser({ savedJobs: data.savedJobs })
      setJobs(prev => prev.filter(j => j._id !== jobId))
      toast.success('Removed from saved')
    } catch { toast.error('Failed') }
  }

  return (
    <div className="dash-card">
      <div className="dash-card-header"><h2>Saved Jobs ({jobs.length})</h2></div>
      {loading ? <div className="spinner" /> : jobs.length === 0 ? (
        <div className="dash-empty">
          <div className="dash-empty-icon">ðŸ”–</div>
          <h3>No saved jobs yet</h3>
          <p>Bookmark jobs you like and apply later.</p>
          <Link to="/jobs" className="btn btn-primary mt-2">Browse Jobs</Link>
        </div>
      ) : (
        <div className="app-list">
          {jobs.map(job => (
            <div key={job._id} className="app-item">
              <div className="app-company-logo">{job.company?.charAt(0)}</div>
              <div className="app-info">
                <h4>{job.title}</h4>
                <p>{job.company} Â· {job.location}</p>
              </div>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <Link to={`/jobs/${job._id}`} className="btn btn-outline btn-sm">View</Link>
                <button className="btn btn-ghost btn-sm" onClick={() => handleUnsave(job._id)}>Remove</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function ChangePasswordPanel() {
  const [form, setForm] = useState({ current: '', newPass: '', confirm: '' })
  const [loading, setLoading] = useState(false)
  const set = f => e => setForm(p => ({ ...p, [f]: e.target.value }))

  const submit = async e => {
    e.preventDefault()
    if (form.newPass !== form.confirm) return toast.error('Passwords do not match')
    if (form.newPass.length < 6) return toast.error('Password must be at least 6 characters')
    setLoading(true)
    try {
      await api.put('/auth/change-password', { currentPassword: form.current, newPassword: form.newPass })
      toast.success('Password changed!')
      setForm({ current: '', newPass: '', confirm: '' })
    } catch (err) { toast.error(err.response?.data?.message || 'Failed') }
    setLoading(false)
  }

  return (
    <div className="dash-card">
      <div className="dash-card-header"><h2>Change Password</h2></div>
      <form onSubmit={submit} style={{ maxWidth: 420 }}>
        <div className="form-group"><label>Current Password</label><input type="password" required value={form.current} onChange={set('current')} placeholder="â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢" /></div>
        <div className="form-group"><label>New Password</label><input type="password" required minLength={6} value={form.newPass} onChange={set('newPass')} placeholder="Min 6 characters" /></div>
        <div className="form-group"><label>Confirm New Password</label><input type="password" required value={form.confirm} onChange={set('confirm')} placeholder="Repeat new password" /></div>
        <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Saving...' : 'Update Password'}</button>
      </form>
    </div>
  )
}

function ProfilePicturePanel({ user, onAvatarUpdate }) {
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
      // persist to localStorage via context
      updateUser({ avatar: data.avatar })
      onAvatarUpdate(fullUrl)
      toast.success('Profile picture updated!')
    } catch (err) { toast.error(err.response?.data?.message || 'Failed') }
    setLoading(false)
  }

  return (
    <div className="dash-card">
      <div className="dash-card-header"><h2>Profile Picture</h2></div>
      <form onSubmit={submit}>
        <div className="avatar-upload-area">
          <div className="avatar-preview">
            {preview
              ? <img src={preview} alt="avatar" />
              : <span>{user?.name?.charAt(0).toUpperCase()}</span>}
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

function BrowseJobsPanel() {
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')

  const fetchJobs = async () => {
    setLoading(true)
    try {
      const params = {}
      if (search) params.search = search
      if (category) params.category = category
      const { data } = await api.get('/jobs', { params })
      setJobs(data)
    } catch { setJobs([]) }
    setLoading(false)
  }

  useEffect(() => { fetchJobs() }, [])

  return (
    <div className="dash-card">
      <div className="dash-card-header"><h2>Browse Jobs</h2></div>

      {/* Search bar */}
      <div className="browse-filters">
        <div className="filter-search">
          <FiSearch size={16} />
          <input placeholder="Search jobs..." value={search}
            onChange={e => setSearch(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && fetchJobs()} />
        </div>
        <select value={category} onChange={e => { setCategory(e.target.value); setTimeout(fetchJobs, 0) }}>
          <option value="">All Categories</option>
          {cats.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <button className="btn btn-primary btn-sm" onClick={fetchJobs}>
          <FiSearch size={14} /> Search
        </button>
      </div>

      {loading ? (
        <div className="dash-loading mt-2">
          {[...Array(4)].map((_, i) => <div key={i} className="skeleton dash-skeleton" />)}
        </div>
      ) : jobs.length === 0 ? (
        <div className="dash-empty">
          <div className="dash-empty-icon">ðŸ”</div>
          <h3>No jobs found</h3>
          <p>Try adjusting your search filters.</p>
        </div>
      ) : (
        <div className="app-list mt-2">
          {jobs.map(job => (
            <Link key={job._id} to={`/jobs/${job._id}`} className="app-item browse-job-item">
              <div className="app-company-logo">{job.company?.charAt(0)}</div>
              <div className="app-info">
                <h4>{job.title}</h4>
                <p>{job.company} Â· {job.location} Â· {job.type}</p>
              </div>
              <span className="badge badge-primary">{job.category}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

export default function Dashboard() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [applications, setApplications] = useState([])
  const [myJobs, setMyJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [activeTab, setActiveTab] = useState('dashboard')
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [avatarUrl, setAvatarUrl] = useState(
    user?.avatar ? `${API_BASE}${user.avatar}` : null
  )

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (user.role === 'user') {
          const { data } = await api.get('/applications/my')
          setApplications(data)
        } else {
          const { data } = await api.get('/jobs')
          setMyJobs(data.filter(j => j.postedBy?._id === user._id || j.postedBy === user._id))
        }
      } catch {}
      setLoading(false)
    }
    fetchData()
  }, [])

  const isEmployer = user.role === 'company' || user.role === 'admin' || user.role === 'private_client'
  const accepted = applications.filter(a => a.status === 'accepted').length
  const pending = applications.filter(a => a.status === 'pending').length
  const activeJobs = myJobs.filter(j => j.isActive).length

  const handleLogout = () => { logout(); navigate('/login') }

  const employerNav = [
    { id: 'dashboard',   icon: <FiGrid size={18} />,      label: 'Dashboard' },
    { id: 'post-job',    icon: <FiPlus size={18} />,      label: 'Post Job' },
    { id: 'posted-jobs', icon: <FiBriefcase size={18} />, label: 'Posted Jobs' },
    { id: 'browse',      icon: <FiSearch size={18} />,    label: 'Browse Jobs' },
    { id: 'settings',    icon: <FiSettings size={18} />,  label: 'Settings' },
  ]
  const seekerNav = [
    { id: 'dashboard',    icon: <FiGrid size={18} />,     label: 'Dashboard' },
    { id: 'applications', icon: <FiFileText size={18} />, label: 'My Applications' },
    { id: 'saved-jobs',   icon: <FiSearch size={18} />,   label: 'Saved Jobs' },
    { id: 'browse',       icon: <FiSearch size={18} />,   label: 'Browse Jobs' },
    { id: 'settings',     icon: <FiSettings size={18} />, label: 'Settings' },
  ]
  const navItems = isEmployer ? employerNav : seekerNav

  const renderContent = () => {
    if (loading) return (
      <div className="dash-loading">
        {[...Array(3)].map((_, i) => <div key={i} className="skeleton dash-skeleton" />)}
      </div>
    )

    if (activeTab === 'post-job') return (
      <PostJobForm user={user} onSuccess={() => { setActiveTab('posted-jobs'); setLoading(true); api.get('/jobs').then(r => { setMyJobs(r.data.filter(j => j.postedBy?._id === user._id || j.postedBy === user._id)); setLoading(false) }) }} />
    )

    if (activeTab === 'browse') return <BrowseJobsPanel />

    if (activeTab === 'settings') return (
      <div className="dash-card">
        <div className="dash-card-header"><h2>Account Settings</h2></div>
        <div className="settings-info">
          <div className="settings-row"><span>Name</span><strong>{user.name}</strong></div>
          <div className="settings-row"><span>Email</span><strong>{user.email}</strong></div>
          <div className="settings-row"><span>Role</span><span className={`role-pill ${user.role}`}>{user.role}</span></div>
          {isEmployer && user.companyName && <div className="settings-row"><span>Company</span><strong>{user.companyName}</strong></div>}
          {isEmployer && user.industry && <div className="settings-row"><span>Industry</span><strong>{user.industry}</strong></div>}
        </div>
      </div>
    )

    if (activeTab === 'change-password') return <ChangePasswordPanel />

    if (activeTab === 'profile-picture') return <ProfilePicturePanel user={user} onAvatarUpdate={setAvatarUrl} />

    if (activeTab === 'resume-upload') return <ResumeUploadPanel />

    if (activeTab === 'saved-jobs') return <SavedJobsPanel />

    const checks = [!!user.name, !!user.email, !!user.avatar, !!user.resume]
    const score = Math.round((checks.filter(Boolean).length / checks.length) * 100)

    if (isEmployer) return (
      <div className="dash-card">
        <div className="dash-card-header">
          <h2>{activeTab === 'posted-jobs' ? 'Posted Jobs' : 'Overview'}</h2>
        </div>
        {myJobs.length === 0 ? (
          <div className="dash-empty">
            <div className="dash-empty-icon">ðŸ’¼</div>
            <h3>No jobs posted yet</h3>
            <p>Start posting jobs to find the right candidates.</p>
            <Link to="/post-job" className="btn btn-primary mt-2">Post a Job</Link>
          </div>
        ) : (
          <div className="app-list">
            {myJobs.map((job, i) => (
              <div key={job._id} className="app-item" style={{ animationDelay: `${i * 0.05}s` }}>
                <div className="app-company-logo">{job.company?.charAt(0)}</div>
                <div className="app-info">
                  <h4>{job.title}</h4>
                  <p>{job.company} Â· {job.location} Â· {job.type}</p>
                </div>
                <span className={`badge ${job.isActive ? 'badge-success' : 'badge-danger'}`}>
                  {job.isActive ? <FiCheckCircle size={13} /> : <FiXCircle size={13} />}
                  {job.isActive ? 'Active' : 'Closed'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    )

    return (
      <>
        {!isEmployer && (
          <div className="dash-card profile-complete-card" style={{ marginBottom: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <h4 style={{ fontSize: '14px', fontWeight: '700' }}>Profile Completeness</h4>
              <span style={{ fontSize: '14px', fontWeight: '800', color: score === 100 ? '#10b981' : 'var(--primary)' }}>{score}%</span>
            </div>
            <div className="profile-progress-bar">
              <div className="profile-progress-fill" style={{ width: `${score}%` }} />
            </div>
            <div className="profile-checks">
              {[['Name', !!user.name], ['Email', !!user.email], ['Photo', !!user.avatar], ['Resume', !!user.resume]].map(([label, done]) => (
                <span key={label} className={`profile-check ${done ? 'done' : ''}`}>{done ? '\u2713' : '\u25CB'} {label}</span>
              ))}
            </div>
            {score < 100 && <p style={{ fontSize: '12px', color: 'var(--gray-500)', marginTop: '8px' }}>Complete your profile to get noticed by employers</p>}
          </div>
        )}
        <div className="dash-card">
          <div className="dash-card-header">
            <h2>My Applications</h2>
          </div>
          {applications.length === 0 ? (
            <div className="dash-empty">
              <div className="dash-empty-icon">ðŸ”</div>
              <h3>No applications yet</h3>
              <p>Start applying to jobs that match your skills.</p>
              <Link to="/jobs" className="btn btn-primary mt-2">Browse Jobs</Link>
            </div>
          ) : (
            <div className="app-list">
              {applications.map((app, i) => (
                <div key={app._id} className="app-item" style={{ animationDelay: `${i * 0.05}s` }}>
                  <div className="app-company-logo">{app.job?.company?.charAt(0)}</div>
                  <div className="app-info">
                    <h4>{app.job?.title}</h4>
                    <p>{app.job?.company} Â· {app.job?.location}</p>
                  </div>
                  <span className={`badge ${statusColors[app.status]}`}>
                    {statusIcons[app.status]} {app.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </>
    )
  }

  return (
    <div className="dash-page">
      {sidebarOpen && <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />}

      <aside className={`dash-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-profile">
          <div className="sidebar-avatar">
            {avatarUrl
              ? <img src={avatarUrl} alt="avatar" style={{width:'100%',height:'100%',objectFit:'cover',borderRadius:'12px'}} />
              : user.name?.charAt(0).toUpperCase()}
          </div>
          <div className="sidebar-profile-info">
            <p className="sidebar-name">{user.name}</p>
            <span className={`role-pill ${user.role}`}>{user.role}</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          {navItems.map(item => {
            if (item.id === 'settings') return (
              <div key="settings-group">
                <button
                  className={`sidebar-link ${(activeTab === 'settings' || activeTab === 'change-password' || activeTab === 'profile-picture') ? 'active' : ''}`}
                  onClick={() => { setSettingsOpen(o => !o); setActiveTab('settings'); setSidebarOpen(false) }}>
                  <FiSettings size={18} /> Settings
                  <span className="sidebar-chevron">{settingsOpen ? <FiChevronUp size={14}/> : <FiChevronDown size={14}/>}</span>
                </button>
                {settingsOpen && (
                  <div className="sidebar-sub">
                    <button className={`sidebar-sub-link ${activeTab === 'change-password' ? 'active' : ''}`}
                      onClick={() => { setActiveTab('change-password'); setSidebarOpen(false) }}>
                      <FiLock size={14} /> Change Password
                    </button>
                    <button className={`sidebar-sub-link ${activeTab === 'profile-picture' ? 'active' : ''}`}
                      onClick={() => { setActiveTab('profile-picture'); setSidebarOpen(false) }}>
                      <FiImage size={14} /> Profile Picture
                    </button>
                    {!isEmployer && (
                      <button className={`sidebar-sub-link ${activeTab === 'resume-upload' ? 'active' : ''}`}
                        onClick={() => { setActiveTab('resume-upload'); setSidebarOpen(false) }}>
                        <FiUpload size={14} /> Upload Resume
                      </button>
                    )}
                  </div>
                )}
              </div>
            )
            return item.href ? (
              <Link key={item.id} to={item.href} className="sidebar-link"
                onClick={() => setSidebarOpen(false)}>
                {item.icon} {item.label}
              </Link>
            ) : (
              <button key={item.id}
                className={`sidebar-link ${activeTab === item.id ? 'active' : ''}`}
                onClick={() => { setActiveTab(item.id); setSidebarOpen(false) }}>
                {item.icon} {item.label}
              </button>
            )
          })}
        </nav>

        <button className="sidebar-logout" onClick={handleLogout}>
          <FiLogOut size={18} /> Logout
        </button>
      </aside>

      <div className="dash-main">
        <div className="dash-topbar dash-topbar-mobile">
          <button className="sidebar-toggle" onClick={() => setSidebarOpen(o => !o)}>
            {sidebarOpen ? <FiX size={22} /> : <FiMenu size={22} />}
          </button>
        </div>

        <div className="dash-content">
          {activeTab !== 'post-job' && (
          <div className="dash-stats">
            {isEmployer ? (
              <>
                <div className="dstat-card">
                  <div className="dstat-icon purple"><FiBriefcase size={20} /></div>
                  <div className="dstat-info">
                    <span className="dstat-num">{myJobs.length}</span>
                    <span className="dstat-label">Jobs Posted</span>
                  </div>
                </div>
                <div className="dstat-card">
                  <div className="dstat-icon green"><FiCheckCircle size={20} /></div>
                  <div className="dstat-info">
                    <span className="dstat-num">{activeJobs}</span>
                    <span className="dstat-label">Active Jobs</span>
                  </div>
                </div>
                <div className="dstat-card">
                  <div className="dstat-icon cyan"><FiFileText size={20} /></div>
                  <div className="dstat-info">
                    <span className="dstat-num">{myJobs.length - activeJobs}</span>
                    <span className="dstat-label">Closed Jobs</span>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="dstat-card">
                  <div className="dstat-icon purple"><FiFileText size={20} /></div>
                  <div className="dstat-info">
                    <span className="dstat-num">{applications.length}</span>
                    <span className="dstat-label">Total Applied</span>
                  </div>
                </div>
                <div className="dstat-card">
                  <div className="dstat-icon amber"><FiClock size={20} /></div>
                  <div className="dstat-info">
                    <span className="dstat-num">{pending}</span>
                    <span className="dstat-label">Pending</span>
                  </div>
                </div>
                <div className="dstat-card">
                  <div className="dstat-icon green"><FiCheckCircle size={20} /></div>
                  <div className="dstat-info">
                    <span className="dstat-num">{accepted}</span>
                    <span className="dstat-label">Accepted</span>
                  </div>
                </div>
              </>
            )}
          </div>
          )}

          {renderContent()}
        </div>
      </div>
    </div>
  )
}


