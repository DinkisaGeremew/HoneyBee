import { Link } from 'react-router-dom'
import './Footer.css'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-top">
        <div className="container footer-grid">

          {/* Brand + Contact */}
          <div className="footer-brand">
            <h2 className="footer-logo">DG Jobs</h2>
            <p className="footer-tagline">East African Network</p>
            <div className="footer-countries">
              <span>ETHIOPIA</span><span>KENYA</span><span>RWANDA</span><span>UGANDA</span>
            </div>
            <div className="footer-contact">
              <p><strong>Country Office</strong></p>
              <p>Holeta Oromia, Ethiopia</p>
              <p>(+251) 927333140 | 7-01-83-58-68</p>
            </div>
          </div>

          {/* Candidates */}
          <div className="footer-col">
            <h4>Candidates</h4>
            <ul>
              <li><Link to="/jobs">Job Search</Link></li>
              <li><Link to="/jobs">CV Writing</Link></li>
              <li><Link to="/jobs">Telegram Job Alert</Link></li>
              <li><Link to="/jobs">Companies Hiring</Link></li>
            </ul>
          </div>

          {/* Employers */}
          <div className="footer-col">
            <h4>Employers</h4>
            <ul>
              <li><Link to="/post-job">Recruitment</Link></li>
              <li><Link to="/post-job">Job Posting</Link></li>
              <li><Link to="/post-job">CV / Candidates Search</Link></li>
              <li><Link to="/post-job">Outsourcing</Link></li>
              <li><Link to="/post-job">Employee Training</Link></li>
            </ul>
          </div>

          {/* Others */}
          <div className="footer-col">
            <h4>Others</h4>
            <ul>
              <li><Link to="/jobs">Salary Calculator</Link></li>
              <li><Link to="/jobs">Get Extra Income</Link></li>
            </ul>

          </div>

        </div>
      </div>

      <div className="footer-bottom">
        <div className="container footer-bottom-inner">
          <p style={{ textAlign: 'center', width: '100%' }}>© 2026 DG Web Technologies. All Rights Reserved.</p>
        </div>
      </div>
    </footer>
  )
}
