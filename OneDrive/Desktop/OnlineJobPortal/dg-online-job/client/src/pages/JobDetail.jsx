import { API_BASE } from '../services/config'
import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import { FiMapPin, FiBriefcase, FiDollarSign, FiClock, FiArrowLeft, FiCalendar, FiBookmark, FiEye, FiUsers } from 'react-icons/fi'
import './JobDetail.css'

export default function JobDetail() {
  const { id } = useParams()
  const { user, updateUser } = useAuth()
  const navigate = useNavigate()
  const [job, setJob] = useState(null)
  const [applying, setApplying] = useState(false)
  const [applied, setApplied] = useState(false)
  const [related, setRelated] = useState([])

  const isSaved = user?.savedJobs?.includes(id)

  useEffect(() => {
    api.get(`/jobs/${id}`).then(r => {
      setJob(r.data)
      api.get('/jobs', { params: { category: r.data.category } })
        .then(res => setRelated(res.data.filter(j => j._id !== id).slice(0, 3)))
    }).catch(() => navigate('/jobs'))
  }, [id])

  const handleApply = async () => {
    if (!user) return navigate('/login')
    setApplying(true)
    try {
      await api.post(`/applications/${id}`, {})
      setApplied(true)
      toast.success('Application submitted!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to apply')
    }
    setApplying(false)
  }

  const handleSave = async () => {
    if (!user) return navigate('/login')
    try {
      const { data } = await api.post(`/auth/save-job/${id}`)
      updateUser({ savedJobs: data.savedJobs })
      toast.success(data.savedJobs.includes(id) ? 'Job saved!' : 'Removed from saved')
    } catch { toast.error('Failed') }
  }

  if (!job) return <div className="page flex-center"><div className="spinner" /></div>

  const isExpired = job.deadline && new Date(job.deadline) < new Date()

  return (
    <div className="page">
      <div className="container">
        <button className="back-btn" onClick={() => navigate(-1)}>
          <FiArrowLeft /> Back to Jobs
        </button>

        <div className="job-detail-layout">
          <div>
            <div className="card job-detail-card">
              {/* Featured/Urgent badges */}
              {(job.isFeatured || job.isUrgent) && (
                <div className="jd-top-badges">
                  {job.isFeatured && <span className="jc-badge jc-badge-featured">Featured</span>}
                  {job.isUrgent && <span className="jc-badge jc-badge-urgent">Urgent</span>}
                </div>
              )}

              <div className="jd-header">
                <div className="company-logo-lg">
                  {job.postedBy?.companyLogo
                    ? <img src={`${API_BASE}${job.postedBy.companyLogo}`} alt={job.company} style={{width:'100%',height:'100%',objectFit:'contain',borderRadius:'12px'}} />
                    : job.company?.charAt(0)}
                  {job.postedBy?.isVerified && <span className="jd-verified">✓ Verified</span>}
                </div>
                <div>
                  <h1>{job.title}</h1>
                  <p className="jd-company">{job.company}</p>
                </div>
              </div>

              <div className="jd-meta">
                <span><FiMapPin /> {job.location}</span>
                <span><FiBriefcase /> {job.jobType || job.type}</span>
                {job.salary && <span><FiDollarSign /> {job.salary} {job.salaryCurrency}</span>}
                <span><FiClock /> Posted {new Date(job.createdAt).toLocaleDateString()}</span>
                {job.deadline && (
                  <span style={{ color: isExpired ? 'var(--danger)' : 'var(--gray-600)' }}>
                    <FiCalendar /> Deadline: {new Date(job.deadline).toLocaleDateString()}
                    {isExpired && ' (Expired)'}
                  </span>
                )}
                {job.views > 0 && <span><FiEye /> {job.views} views</span>}
                {job.vacancies > 1 && <span><FiUsers /> {job.vacancies} Vacancies</span>}
              </div>

              <div className="jd-badge-row">
                <span className="badge badge-primary">{job.category}</span>
                {job.experience && <span className="badge badge-gray">{job.experience}</span>}
                {job.education && <span className="badge badge-gray">{job.education}</span>}
                {job.jobSite && <span className="badge badge-gray">{job.jobSite}</span>}
                <span className={`badge ${job.isActive ? 'badge-success' : 'badge-danger'}`}>
                  {job.isActive ? 'Active' : 'Closed'}
                </span>
              </div>

              {job.skills?.length > 0 && (
                <div className="jd-skills">
                  <h4>Required Skills</h4>
                  <div className="jc-skills">
                    {job.skills.map(s => <span key={s} className="jc-skill">{s}</span>)}
                  </div>
                </div>
              )}

              <hr className="divider" />
              <h2>Job Description</h2>
              <p className="jd-description">{job.description}</p>
            </div>

            {/* Related Jobs */}
            {related.length > 0 && (
              <div className="card mt-2">
                <h3 style={{ marginBottom: '16px', fontSize: '16px', fontWeight: '700' }}>Similar Jobs</h3>
                <div className="related-jobs">
                  {related.map(j => (
                    <Link key={j._id} to={`/jobs/${j._id}`} className="related-job-item">
                      <div className="related-job-logo">{j.company?.charAt(0)}</div>
                      <div>
                        <p className="related-job-title">{j.title}</p>
                        <p className="related-job-company">{j.company} · {j.location}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div>
            <div className="card apply-card">
              <h3>Apply for this Job</h3>
              {applied ? (
                <div className="applied-success">✅ Application submitted!</div>
              ) : user?.role === 'user' ? (
                <>
                  <button className="btn btn-primary" style={{ width: '100%' }} disabled={applying || isExpired} onClick={handleApply}>
                    {applying ? 'Submitting...' : isExpired ? 'Deadline Passed' : 'Apply Now'}
                  </button>
                  {user?.resume && (
                    <p className="apply-note mt-1" style={{ fontSize: '12px', color: 'var(--gray-500)' }}>
                      Your CV is on file — one-click apply enabled
                    </p>
                  )}
                </>
              ) : !user ? (
                <div>
                  <p className="apply-note">Login to apply for this job.</p>
                  <button className="btn btn-primary" style={{ width: '100%' }} onClick={() => navigate('/login')}>
                    Login to Apply
                  </button>
                </div>
              ) : (
                <p className="apply-note">Only job seekers can apply.</p>
              )}

              {user && (
                <button className={`btn btn-outline mt-2`} style={{ width: '100%' }} onClick={handleSave}>
                  <FiBookmark size={14} /> {isSaved ? 'Unsave Job' : 'Save Job'}
                </button>
              )}
            </div>

            <div className="card mt-2">
              <h4>About the Company</h4>
              {job.postedBy?.companyLogo && (
                <img src={`${API_BASE}${job.postedBy.companyLogo}`} alt="" style={{ width: '48px', height: '48px', objectFit: 'contain', borderRadius: '8px', marginBottom: '8px' }} />
              )}
              <p className="apply-note mt-1" style={{ fontWeight: '600', color: 'var(--gray-800)' }}>
                {job.postedBy?.companyName || job.postedBy?.name}
                {job.postedBy?.isVerified && <span style={{ color: '#10b981', marginLeft: '6px', fontSize: '12px' }}>✓ Verified</span>}
              </p>
              {job.postedBy?.about && <p className="apply-note mt-1">{job.postedBy.about}</p>}
              <p className="apply-note">{job.postedBy?.email}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}


