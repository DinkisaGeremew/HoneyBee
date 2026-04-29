import { API_BASE } from '../services/config'
import { Link } from 'react-router-dom'
import { FiMapPin, FiClock, FiDollarSign, FiBriefcase, FiArrowRight, FiBookmark, FiEye } from 'react-icons/fi'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'
import toast from 'react-hot-toast'
import './JobCard.css'

export default function JobCard({ job, onSaveToggle }) {
  const { user, updateUser } = useAuth()
  const isSaved = user?.savedJobs?.includes(job._id)

  const handleSave = async (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (!user) return toast.error('Login to save jobs')
    try {
      const { data } = await api.post(`/auth/save-job/${job._id}`)
      updateUser({ savedJobs: data.savedJobs })
      toast.success(data.savedJobs.includes(job._id) ? 'Job saved!' : 'Removed from saved')
      if (onSaveToggle) onSaveToggle()
    } catch {
      toast.error('Failed to save job')
    }
  }

  return (
    <Link to={`/jobs/${job._id}`} className={`job-card ${job.isFeatured ? 'job-card-featured' : ''}`}>
      <div className="jc-badges">
        {job.isFeatured && <span className="jc-badge jc-badge-featured">Featured</span>}
        {job.isUrgent && <span className="jc-badge jc-badge-urgent">Urgent</span>}
      </div>
      <div className="jc-header">
        <div className="company-logo">
          {job.postedBy?.companyLogo
            ? <img src={`${API_BASE}${job.postedBy.companyLogo}`} alt={job.company} />
            : job.company?.charAt(0)}
          {job.postedBy?.isVerified && <span className="verified-badge" title="Verified">v</span>}
        </div>
        <div className="jc-info">
          <h3 className="job-title">{job.title}</h3>
          <p className="job-company">{job.company}</p>
        </div>
        <button className={`save-btn ${isSaved ? 'saved' : ''}`} onClick={handleSave} title={isSaved ? 'Unsave' : 'Save job'}>
          <FiBookmark size={16} />
        </button>
      </div>
      <div className="job-meta">
        <span><FiMapPin size={13} /> {job.location}</span>
        <span><FiBriefcase size={13} /> {job.category}</span>
        {job.salary && job.salary !== 'Negotiable' && (
          <span><FiDollarSign size={13} /> {job.salary} {job.salaryCurrency}</span>
        )}
        {job.jobType && (
          <span className="badge badge-primary" style={{ fontSize: '11px', padding: '2px 8px' }}>{job.jobType}</span>
        )}
      </div>
      <p className="job-desc">{job.description?.slice(0, 120)}...</p>
      {job.skills?.length > 0 && (
        <div className="jc-skills">
          {job.skills.slice(0, 3).map(s => <span key={s} className="jc-skill">{s}</span>)}
          {job.skills.length > 3 && <span className="jc-skill jc-skill-more">+{job.skills.length - 3}</span>}
        </div>
      )}
      <div className="jc-footer">
        <span className="job-date"><FiClock size={12} /> {new Date(job.createdAt).toLocaleDateString()}</span>
        {job.views > 0 && <span className="jc-views"><FiEye size={12} /> {job.views}</span>}
        <span className="view-btn">View Details <FiArrowRight size={13} /></span>
      </div>
    </Link>
  )
}


