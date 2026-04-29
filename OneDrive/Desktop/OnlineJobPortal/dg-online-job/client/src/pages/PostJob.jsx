import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'
import toast from 'react-hot-toast'
import { FiX } from 'react-icons/fi'
import './PostJob.css'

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

export default function PostJob() {
  const navigate = useNavigate()
  const { user } = useAuth()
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

  const set = (f) => (e) => setForm(p => ({ ...p, [f]: e.target.value }))

  const addSkill = (skill) => {
    if (!skill.trim() || form.skills.includes(skill) || form.skills.length >= 6) return
    setForm(p => ({ ...p, skills: [...p.skills, skill.trim()] }))
    setSkillInput('')
  }
  const removeSkill = (skill) => setForm(p => ({ ...p, skills: p.skills.filter(s => s !== skill) }))
  const handleSkillKey = (e) => { if (e.key === 'Enter') { e.preventDefault(); addSkill(skillInput) } }

  const submit = async (e, draft = false) => {
    e.preventDefault()
    if (!form.title) return toast.error('Job title is required')
    if (!form.category) return toast.error('Job sector is required')
    if (!form.description) return toast.error('Job description is required')
    if (!form.country) return toast.error('Country is required')
    const deadline = form.deadline ? new Date(form.deadline) : new Date(Date.now() + 15 * 24 * 60 * 60 * 1000)
    const payload = { ...form, location: form.city ? form.city + ', ' + form.country : form.country, deadline, isDraft: draft, type: form.jobType || 'Full-Time' }
    setLoading(true)
    try {
      await api.post('/jobs', payload)
      toast.success(draft ? 'Draft saved!' : 'Job posted successfully!')
      navigate('/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to post job')
    }
    setLoading(false)
  }

  const descLeft = 5000 - (form.description?.length || 0)

  return (
    <div className="page">
      <div className="container">
        <div className="pj-wrap">
          <div className="pj-header">
            <h1>Post a Job</h1>
            <p>Fill in the details below to attract the right candidates</p>
          </div>
          <form onSubmit={(e) => submit(e, false)}>

            <div className="pj-section">
              <h3 className="pj-section-title">Job Information</h3>
              <div className="form-group">
                <label>Job Title <span className="req">*</span></label>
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
                  <label>Job Sector <span className="req">*</span></label>
                  <select value={form.category} onChange={set('category')} required>
                    <option value="">Select Job Sector</option>
                    {JOB_SECTORS.map(o => <option key={o}>{o}</option>)}
                  </select>
                </div>
              </div>
              <div className="pj-grid-3">
                <div className="form-group">
                  <label>Educational Qualification <span className="pj-opt">(optional)</span></label>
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
                  <label>Job Deadline <span className="pj-opt">(optional)</span></label>
                  <input type="date" value={form.deadline} onChange={set('deadline')} />
                  <span className="pj-hint">Default: 15 days</span>
                </div>
                <div className="form-group">
                  <label>Vacancies <span className="pj-opt">(optional)</span></label>
                  <input type="number" min={1} value={form.vacancies} onChange={set('vacancies')} placeholder="e.g. 3" />
                </div>
              </div>
              <div className="form-group">
                <label>Skills and Expertise <span className="pj-opt">Max 6 ({6 - form.skills.length} left)</span></label>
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
              <div className="pj-tip">
                <span>Quick Tip!</span>
                <span>Create a high quality job post to attract top talents on DG Jobs!</span>
              </div>
              <div className="form-group">
                <label>Job Description <span className="req">*</span></label>
                <textarea rows={8} required maxLength={5000} value={form.description} onChange={set('description')} placeholder="Describe the role, responsibilities, requirements and benefits..." />
                <span className="pj-hint">{descLeft} chars left</span>
              </div>
            </div>

            <div className="pj-section">
              <h3 className="pj-section-title">Work Location</h3>
              <div className="grid-2">
                <div className="form-group">
                  <label>Country <span className="req">*</span></label>
                  <select value={form.country} onChange={e => { set('country')(e); setForm(p => ({ ...p, country: e.target.value, city: '' })) }} required>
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
                <label>Work Address <span className="pj-opt">(optional)</span></label>
                <input value={form.workAddress} onChange={set('workAddress')} placeholder="e.g. Bole Road, Building 5" />
              </div>
            </div>

            <div className="pj-section">
              <h3 className="pj-section-title">Salary Information</h3>
              <div className="pj-tip">
                <span>Quick Tip!</span>
                <span>Job posts with salaries see up to 3x more applications.</span>
              </div>
              <div className="pj-grid-3">
                <div className="form-group">
                  <label>Salary / Compensation Type</label>
                  <select value={form.salaryType} onChange={set('salaryType')}>
                    <option value="">Select Compensation Type</option>
                    {SALARY_TYPES.map(o => <option key={o}>{o}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Salary / Compensation Amount <span className="pj-opt">(optional)</span></label>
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
              <button type="button" className="btn btn-outline btn-lg" onClick={() => navigate(-1)}>Go Back</button>
              <button type="button" className="btn btn-ghost btn-lg" disabled={loading} onClick={(e) => submit(e, true)}>Save As Draft</button>
              <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>{loading ? 'Posting...' : 'Continue'}</button>
            </div>

          </form>
        </div>
      </div>
    </div>
  )
}
