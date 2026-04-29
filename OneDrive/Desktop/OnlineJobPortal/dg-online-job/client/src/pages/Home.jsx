import { Link, useNavigate } from 'react-router-dom'
import { FiSearch, FiMapPin, FiBriefcase, FiUsers, FiTrendingUp, FiZap } from 'react-icons/fi'
import { useState } from 'react'
import Footer from '../components/Footer'
import './Home.css'

const categories = [
  { name: 'Technology', icon: '💻' },
  { name: 'Design', icon: '🎨' },
  { name: 'Marketing', icon: '📣' },
  { name: 'Finance', icon: '💰' },
  { name: 'Healthcare', icon: '🏥' },
  { name: 'Education', icon: '📚' },
  { name: 'Engineering', icon: '⚙️' },
  { name: 'Sales', icon: '📈' },
]

const companies = [
  { name: 'TechCorp',    initials: 'TC', color: '#0d9488' },
  { name: 'DesignHub',   initials: 'DH', color: '#6366f1' },
  { name: 'DataFlow',    initials: 'DF', color: '#f59e0b' },
  { name: 'BuildCo',     initials: 'BC', color: '#10b981' },
  { name: 'FinEdge',     initials: 'FE', color: '#ef4444' },
  { name: 'MediCare',    initials: 'MC', color: '#3b82f6' },
  { name: 'EduLearn',    initials: 'EL', color: '#8b5cf6' },
  { name: 'SalesForce',  initials: 'SF', color: '#ec4899' },
  { name: 'CloudBase',   initials: 'CB', color: '#14b8a6' },
  { name: 'GreenTech',   initials: 'GT', color: '#22c55e' },
  { name: 'NovaSoft',    initials: 'NS', color: '#f97316' },
  { name: 'PrimeLabs',   initials: 'PL', color: '#a855f7' },
]

function HeroIllustration() {
  return (
    <svg viewBox="0 0 480 400" fill="none" xmlns="http://www.w3.org/2000/svg" className="hero-svg" aria-label="Job seeker illustration">
      {/* Background circle */}
      <circle cx="240" cy="200" r="170" fill="rgba(13,148,136,0.12)" />
      <circle cx="240" cy="200" r="130" fill="rgba(13,148,136,0.1)" />

      {/* Desk */}
      <rect x="80" y="270" width="320" height="14" rx="7" fill="#0d9488" opacity="0.9"/>
      <rect x="110" y="284" width="12" height="60" rx="6" fill="#0d9488" opacity="0.7"/>
      <rect x="358" y="284" width="12" height="60" rx="6" fill="#0d9488" opacity="0.7"/>

      {/* Monitor */}
      <rect x="170" y="170" width="140" height="96" rx="10" fill="#1e293b" stroke="#0d9488" strokeWidth="2"/>
      <rect x="178" y="178" width="124" height="72" rx="6" fill="#0f172a"/>
      {/* Screen content - code lines */}
      <rect x="186" y="186" width="60" height="5" rx="2.5" fill="#0d9488" opacity="0.8"/>
      <rect x="186" y="196" width="90" height="4" rx="2" fill="rgba(255,255,255,0.2)"/>
      <rect x="186" y="205" width="75" height="4" rx="2" fill="rgba(255,255,255,0.15)"/>
      <rect x="186" y="214" width="50" height="4" rx="2" fill="#2dd4bf" opacity="0.7"/>
      <rect x="186" y="223" width="80" height="4" rx="2" fill="rgba(255,255,255,0.15)"/>
      <rect x="186" y="232" width="65" height="4" rx="2" fill="rgba(255,255,255,0.1)"/>
      {/* Monitor stand */}
      <rect x="232" y="266" width="16" height="10" rx="2" fill="#334155"/>
      <rect x="220" y="274" width="40" height="6" rx="3" fill="#334155"/>

      {/* Person - body */}
      <ellipse cx="240" cy="155" rx="22" ry="22" fill="#fbbf24"/>
      {/* Hair */}
      <ellipse cx="240" cy="140" rx="22" ry="12" fill="#1e293b"/>
      <rect x="218" y="140" width="44" height="10" rx="5" fill="#1e293b"/>
      {/* Face details */}
      <circle cx="233" cy="155" r="2.5" fill="#1e293b"/>
      <circle cx="247" cy="155" r="2.5" fill="#1e293b"/>
      <path d="M234 163 Q240 168 246 163" stroke="#1e293b" strokeWidth="1.5" strokeLinecap="round" fill="none"/>
      {/* Shirt / torso */}
      <path d="M210 200 Q215 175 240 172 Q265 175 270 200 L268 270 L212 270 Z" fill="#0d9488"/>
      {/* Arms */}
      <path d="M210 200 Q195 215 190 240" stroke="#fbbf24" strokeWidth="14" strokeLinecap="round" fill="none"/>
      <path d="M270 200 Q285 215 290 240" stroke="#fbbf24" strokeWidth="14" strokeLinecap="round" fill="none"/>
      {/* Hands on desk */}
      <ellipse cx="190" cy="244" rx="10" ry="8" fill="#fbbf24"/>
      <ellipse cx="290" cy="244" rx="10" ry="8" fill="#fbbf24"/>

      {/* Floating job card 1 - top left */}
      <g className="float-card-1">
        <rect x="30" y="80" width="130" height="70" rx="12" fill="white" filter="url(#shadow1)"/>
        <rect x="30" y="80" width="130" height="5" rx="12" fill="#0d9488"/>
        <circle cx="52" cy="110" r="12" fill="#f0fdfa"/>
        <text x="52" y="115" textAnchor="middle" fontSize="12">💼</text>
        <rect x="72" y="100" width="70" height="6" rx="3" fill="#0f172a" opacity="0.8"/>
        <rect x="72" y="112" width="50" height="4" rx="2" fill="#64748b" opacity="0.6"/>
        <rect x="72" y="122" width="40" height="14" rx="7" fill="#f0fdfa"/>
        <text x="92" y="133" textAnchor="middle" fontSize="8" fill="#0d9488" fontWeight="bold">Remote</text>
      </g>

      {/* Floating job card 2 - top right */}
      <g className="float-card-2">
        <rect x="320" y="60" width="130" height="70" rx="12" fill="white" filter="url(#shadow1)"/>
        <rect x="320" y="60" width="130" height="5" rx="12" fill="#6366f1"/>
        <circle cx="342" cy="90" r="12" fill="#eef2ff"/>
        <text x="342" y="95" textAnchor="middle" fontSize="12">🎨</text>
        <rect x="362" y="80" width="70" height="6" rx="3" fill="#0f172a" opacity="0.8"/>
        <rect x="362" y="92" width="50" height="4" rx="2" fill="#64748b" opacity="0.6"/>
        <rect x="362" y="102" width="48" height="14" rx="7" fill="#eef2ff"/>
        <text x="386" y="113" textAnchor="middle" fontSize="8" fill="#6366f1" fontWeight="bold">Full-time</text>
      </g>

      {/* Floating notification - bottom right */}
      <g className="float-card-3">
        <rect x="330" y="290" width="120" height="52" rx="12" fill="white" filter="url(#shadow1)"/>
        <circle cx="352" cy="316" r="12" fill="#d1fae5"/>
        <text x="352" y="321" textAnchor="middle" fontSize="13">✅</text>
        <rect x="372" y="306" width="62" height="6" rx="3" fill="#0f172a" opacity="0.8"/>
        <rect x="372" y="318" width="45" height="4" rx="2" fill="#10b981" opacity="0.8"/>
        <rect x="372" y="328" width="55" height="4" rx="2" fill="#64748b" opacity="0.5"/>
      </g>

      {/* Floating stat - bottom left */}
      <g className="float-card-4">
        <rect x="28" y="295" width="110" height="52" rx="12" fill="white" filter="url(#shadow1)"/>
        <circle cx="50" cy="321" r="12" fill="#fef3c7"/>
        <text x="50" y="326" textAnchor="middle" fontSize="13">⭐</text>
        <rect x="68" y="311" width="55" height="6" rx="3" fill="#0f172a" opacity="0.8"/>
        <rect x="68" y="323" width="40" height="4" rx="2" fill="#f59e0b" opacity="0.8"/>
        <rect x="68" y="333" width="50" height="4" rx="2" fill="#64748b" opacity="0.5"/>
      </g>

      {/* Decorative dots */}
      <circle cx="420" cy="180" r="5" fill="#0d9488" opacity="0.4"/>
      <circle cx="430" cy="200" r="3" fill="#0d9488" opacity="0.3"/>
      <circle cx="415" cy="215" r="4" fill="#2dd4bf" opacity="0.3"/>
      <circle cx="60" cy="240" r="5" fill="#6366f1" opacity="0.3"/>
      <circle cx="48" cy="258" r="3" fill="#6366f1" opacity="0.2"/>

      <defs>
        <filter id="shadow1" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="4" stdDeviation="8" floodColor="rgba(0,0,0,0.15)"/>
        </filter>
      </defs>
    </svg>
  )
}

export default function Home() {
  const [search, setSearch] = useState('')
  const [location, setLocation] = useState('')
  const [category, setCategory] = useState('')
  const navigate = useNavigate()

  const handleSearch = (e) => {
    e.preventDefault()
    const params = new URLSearchParams()
    if (search) params.set('search', search)
    if (location) params.set('location', location)
    if (category) params.set('category', category)
    navigate(`/jobs?${params.toString()}`)
  }

  return (
    <div className="home">
      {/* Hero */}
      <section className="hero">
        <div className="container">
          <div className="hero-grid">
            <div>
              <div className="hero-badge">
                <FiZap size={13} /> Over 10,000 jobs available now
              </div>
              <h1>Find Your<br /><span className="gradient-text">Dream Career</span><br />Today</h1>
              <p className="hero-sub">Connect with top companies and discover opportunities tailored for your skills and ambitions.</p>
              <div className="hero-actions">
                <Link to="/jobs" className="btn btn-primary btn-xl">Browse All Jobs</Link>
                <Link to="/register" className="btn btn-outline-white btn-xl">
                  Get Started Free
                </Link>
              </div>
              <div className="hero-stats">
                <div className="hero-stat"><strong>10K+</strong><span>Jobs Posted</span></div>
                <div className="hero-stat"><strong>5K+</strong><span>Companies</span></div>
                <div className="hero-stat"><strong>50K+</strong><span>Job Seekers</span></div>
              </div>
            </div>

            <div className="hero-visual">
              <HeroIllustration />
            </div>
          </div>
        </div>
      </section>

      {/* Search */}
      <section className="search-section">
        <div className="container">
          <div className="search-card">
            <h3>Search Jobs</h3>
            <form onSubmit={handleSearch}>
              <div className="search-row">
                <div className="search-field">
                  <label>Job Title or Keyword</label>
                  <FiSearch size={16} className="field-icon" />
                  <input placeholder="e.g. React Developer" value={search} onChange={e => setSearch(e.target.value)} />
                </div>
                <div className="search-field">
                  <label>Location</label>
                  <FiMapPin size={16} className="field-icon" />
                  <input placeholder="City or Remote" value={location} onChange={e => setLocation(e.target.value)} />
                </div>
                <div className="search-field">
                  <label>Category</label>
                  <FiBriefcase size={16} className="field-icon" />
                  <select value={category} onChange={e => setCategory(e.target.value)}>
                    <option value="">All Categories</option>
                    {categories.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
                  </select>
                </div>
                <button type="submit" className="btn btn-primary btn-lg" style={{ flexShrink: 0 }}>
                  <FiSearch size={16} /> Search
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* Companies Currently Hiring */}
      <section className="companies-section">
        <div className="container">
          <div className="text-center mb-3">
            <span className="section-label">Hiring Now</span>
            <h2 className="section-title">Companies Currently Hiring</h2>
            <p className="section-sub">Join thousands of professionals at these top companies</p>
          </div>
        </div>
        <div className="companies-marquee-wrap">
          <div className="companies-marquee">
            {[...companies, ...companies].map((c, i) => (
              <div key={i} className="company-logo-card">
                <div className="company-logo-circle" style={{ background: c.color }}>
                  {c.initials}
                </div>
                <span className="company-logo-name">{c.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="categories-section">
        <div className="container">
          <div className="text-center mb-3">
            <span className="section-label">Explore</span>
            <h2 className="section-title">Browse by Category</h2>
            <p className="section-sub">Find jobs in your field of expertise</p>
          </div>
          <div className="categories-grid">
            {categories.map(cat => (
              <Link key={cat.name} to={`/jobs?category=${cat.name}`} className="category-card">
                <div className="cat-icon">{cat.icon}</div>
                <span>{cat.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="features-section">
        <div className="container">
          <div className="text-center mb-3">
            <span className="section-label">Why Us</span>
            <h2 className="section-title">Built for Modern Job Seekers</h2>
            <p className="section-sub">Everything you need to land your next role</p>
          </div>
          <div className="grid-3">
            <div className="feature-card">
              <div className="feature-icon fi-purple"><FiSearch size={26} /></div>
              <h3>Smart Search</h3>
              <p>Filter by category, location, job type and salary to find exactly what you need in seconds.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon fi-cyan"><FiUsers size={26} /></div>
              <h3>Top Companies</h3>
              <p>Access listings from verified companies across all industries, from startups to enterprises.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon fi-green"><FiTrendingUp size={26} /></div>
              <h3>Career Growth</h3>
              <p>Track your applications, get status updates, and grow your career with real opportunities.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section">
        <div className="container">
          <h2>Ready to Find Your Next Role?</h2>
          <p>Join thousands of professionals who found their dream job through DG Jobs.</p>
          <div className="cta-actions">
            <Link to="/login" className="btn btn-white btn-xl">Create Free Account</Link>
            <Link to="/jobs" className="btn btn-outline-white btn-xl">Browse Jobs</Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
