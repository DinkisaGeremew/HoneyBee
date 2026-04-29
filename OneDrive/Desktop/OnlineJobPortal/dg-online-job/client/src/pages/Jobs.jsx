import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import api from '../services/api'
import JobCard from '../components/JobCard'
import { FiSearch, FiFilter } from 'react-icons/fi'
import './Jobs.css'

const categories = ['', 'Technology', 'Marketing', 'Design', 'Finance', 'Healthcare', 'Education', 'Engineering', 'Sales']
const types = ['', 'Full-time', 'Part-time', 'Remote', 'Contract']

export default function Jobs() {
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchParams, setSearchParams] = useSearchParams()
  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || '',
    type: '',
    location: '',
  })

  const fetchJobs = async () => {
    setLoading(true)
    try {
      const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v))
      const { data } = await api.get('/jobs', { params })
      setJobs(data)
    } catch { setJobs([]) }
    setLoading(false)
  }

  useEffect(() => { fetchJobs() }, [])

  const handleSearch = (e) => {
    e.preventDefault()
    fetchJobs()
  }

  return (
    <div className="page">
      <div className="container">
        <div className="jobs-header">
          <h1>Browse Jobs</h1>
          <p>{jobs.length} positions available</p>
        </div>

        {/* Filters */}
        <form className="filters-bar card mb-3" onSubmit={handleSearch}>
          <div className="filter-search">
            <FiSearch size={18} />
            <input
              placeholder="Search jobs..."
              value={filters.search}
              onChange={e => setFilters({ ...filters, search: e.target.value })}
            />
          </div>
          <select value={filters.category} onChange={e => setFilters({ ...filters, category: e.target.value })}>
            <option value="">All Categories</option>
            {categories.slice(1).map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <select value={filters.type} onChange={e => setFilters({ ...filters, type: e.target.value })}>
            <option value="">All Types</option>
            {types.slice(1).map(t => <option key={t} value={t}>{t}</option>)}
          </select>
          <input
            placeholder="Location..."
            value={filters.location}
            onChange={e => setFilters({ ...filters, location: e.target.value })}
          />
          <button type="submit" className="btn btn-primary">
            <FiFilter size={16} /> Filter
          </button>
        </form>

        {loading ? (
          <div className="loading-grid">
            {[...Array(6)].map((_, i) => <div key={i} className="skeleton-card" />)}
          </div>
        ) : jobs.length === 0 ? (
          <div className="empty-state card text-center">
            <p>No jobs found. Try adjusting your filters.</p>
          </div>
        ) : (
          <div className="grid-2">
            {jobs.map(job => <JobCard key={job._id} job={job} />)}
          </div>
        )}
      </div>
    </div>
  )
}
