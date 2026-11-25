import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="page">
      <div className="notfound">
        <div className="notfound-inner">
          <span className="notfound-code">404</span>
          <h1 className="page-title">Page not found</h1>
          <p className="page-subtitle">That page isn&apos;t on the menu.</p>
          <Link to="/" className="btn btn-primary">
            Back to dashboard
          </Link>
        </div>
      </div>
    </div>
  )
}
