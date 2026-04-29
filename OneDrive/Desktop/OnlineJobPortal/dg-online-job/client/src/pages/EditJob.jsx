/* eslint-disable */
import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api from '../services/api'
import toast from 'react-hot-toast'
import './PostJob.css'

const cats = ['Technology','Marketing','Design','Finance','Healthcare','Education','Engineering','Sales']

export default function EditJob() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState(null)

  useEffect(() => {
    api.get(`/jobs/${id}`).then(r => setForm(r.data)).catch(() => navigate('/admin'))
  }, [id])

  const set = (f) => (e) => setForm(p => ({ ...p, [f]: e.target.value }))

  const submit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await api.put(`/jobs/${id}`, form)
      toast.success('Job updated!')
      navigate('/admin')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed')
    }
    setLoading(false)
  }

  if (!form) return <div className="page flex-center"><div className="spinner" /></div>

  return (
    <div className="page">
      <div className="container">
        <div className="post-job-wrap">
          <div className="card">
            <h1>Edit Job</h1>
            <p className="post-sub">Update the job details below.</p>
            <form onSubmit={submit}>
              <div className="grid-2">
                <div className="form-group"><label>Job Title</label><input required value={form.title} onChange={set('title')} /></div>
                <div className="form-group"><label>Company</label><input required value={form.company} onChange={set('company')} /></div>
                <div className="form-group"><label>Location</label><input required value={form.location} onChange={set('location')} /></div>
                <div className="form-group"><label>Salary</label><input value={form.salary} onChange={set('salary')} /></div>
                <div className="form-group">
                  <label>Type</label>
                  <select value={form.type} onChange={set('type')}>
                    <option>Full-time</option><option>Part-time</option><option>Remote</option><option>Contract</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Category</label>
                  <select value={form.category} onChange={set('category')}>
                    {cats.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div className="form-group"><label>Vacancies</label><input type="number" min="1" value={form.vacancies || 1} onChange={set('vacancies')} /></div>
                <div className="form-group">
                  <label>Status</label>
                  <select value={form.isActive ? 'active' : 'closed'} onChange={e => setForm(p => ({ ...p, isActive: e.target.value === 'active' }))}>
                    <option value="active">Active</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>
              </div>
              <div className="form-group"><label>Description</label><textarea rows={6} required value={form.description} onChange={set('description')} /></div>
              <div className="flex gap-2">
                <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>{loading ? 'Saving...' : 'Save Changes'}</button>
                <button type="button" className="btn btn-outline btn-lg" onClick={() => navigate('/admin')}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
