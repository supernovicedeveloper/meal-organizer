import { Link } from 'react-router-dom'
import { IconCheck, IconChefHat, IconGoogle } from '../components/icons.jsx'

const points = [
  'Organise recipes by breakfast, lunch, dinner and snacks',
  'Generate multi-week schedules from your own criteria',
  'Turn any meal plan into a ready-to-shop list',
]

export default function Login() {
  return (
    <div className="auth-shell">
      <aside className="auth-aside">
        <Link to="/" className="auth-brand">
          <span className="brand-mark">
            <IconChefHat size={22} />
          </span>
          Meal Organizer
        </Link>

        <div className="stack">
          <h2 className="auth-headline">
            Plan weeks of meals in minutes, not hours.
          </h2>
          <ul className="auth-points">
            {points.map((point) => (
              <li key={point}>
                <IconCheck size={16} />
                {point}
              </li>
            ))}
          </ul>
        </div>

        <span className="auth-points" style={{ opacity: 0.75 }}>
          Recipe library · Meal schedules · Pantry stock · Shopping lists
        </span>
      </aside>

      <main className="auth-main">
        <div className="auth-card">
          <div>
            <h1>Welcome back</h1>
            <p className="lede">
              Sign in to sync recipes, ingredient stock and meal schedules across devices.
            </p>
          </div>

          <button type="button" className="google-btn">
            <IconGoogle size={20} />
            Continue with Google
          </button>

          <div className="divider">or</div>

          <Link to="/" className="btn btn-ghost">
            Continue as guest
          </Link>

          <p className="auth-footnote">
            Google authentication will be wired up in the auth milestone. Guest access keeps all
            data on this device.
          </p>
        </div>
      </main>
    </div>
  )
}
