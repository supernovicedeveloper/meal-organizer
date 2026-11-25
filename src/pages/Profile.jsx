import { useState } from 'react'
import { Link } from 'react-router-dom'
import PageHeader from '../components/PageHeader.jsx'
import { useData } from '../context/dataContext.js'
import { getInitials } from '../utils/text.js'

function ProfileForm({ profile, onSave }) {
  const initial = {
    displayName: profile.displayName,
    email: profile.email,
    householdSize: profile.householdSize,
    diet: profile.diet,
    units: profile.units,
    weekStart: profile.weekStart,
  }
  const [form, setForm] = useState(initial)
  const [busy, setBusy] = useState(false)
  const [saved, setSaved] = useState(false)

  const update = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }))
    setSaved(false)
  }

  const submit = async (event) => {
    event.preventDefault()
    setBusy(true)
    try {
      await onSave(form)
      setSaved(true)
    } catch {
      // The API error is shown in the app shell.
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="card" onSubmit={submit} aria-label="Profile details">
      <div className="card-header">
        <h2 className="card-title">Personal details</h2>
        <span className="field-hint">
          {saved ? 'Saved to database' : 'Stored in server/data/db.json'}
        </span>
      </div>

      <div className="form-grid">
        <div className="field">
          <label htmlFor="displayName">Display name</label>
          <input
            id="displayName"
            value={form.displayName}
            onChange={update('displayName')}
            autoComplete="name"
          />
        </div>

        <div className="field">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            value={form.email}
            onChange={update('email')}
            autoComplete="email"
          />
        </div>

        <div className="field">
          <label htmlFor="household">Household size</label>
          <select id="household" value={form.householdSize} onChange={update('householdSize')}>
            <option value="1">1 person</option>
            <option value="2">2 people</option>
            <option value="3">3 people</option>
            <option value="4">4 people</option>
            <option value="5">5+ people</option>
          </select>
        </div>

        <div className="field">
          <label htmlFor="diet">Dietary preference</label>
          <select id="diet" value={form.diet} onChange={update('diet')}>
            <option value="none">No preference</option>
            <option value="vegetarian">Vegetarian</option>
            <option value="vegan">Vegan</option>
            <option value="pescatarian">Pescatarian</option>
            <option value="gluten-free">Gluten free</option>
          </select>
        </div>

        <div className="field">
          <label htmlFor="units">Measurement units</label>
          <select id="units" value={form.units} onChange={update('units')}>
            <option value="metric">Metric (g, kg, ml)</option>
            <option value="imperial">Imperial (oz, lb, cups)</option>
          </select>
        </div>

        <div className="field">
          <label htmlFor="weekStart">Week starts on</label>
          <select id="weekStart" value={form.weekStart} onChange={update('weekStart')}>
            <option value="monday">Monday</option>
            <option value="sunday">Sunday</option>
          </select>
        </div>
      </div>

      <div className="form-footer">
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => {
            setForm(initial)
            setSaved(false)
          }}
        >
          Reset
        </button>
        <button type="submit" className="btn btn-primary" disabled={busy}>
          {busy ? 'Saving…' : 'Save changes'}
        </button>
      </div>
    </form>
  )
}

export default function Profile() {
  const { profile, loading, updateProfile } = useData()

  if (loading) {
    return (
      <div className="page">
        <p className="muted">Loading profile…</p>
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="page">
        <div className="card empty">
          <strong>Profile unavailable</strong>
          <span>Start the API with npm run dev and reload.</span>
        </div>
      </div>
    )
  }

  return (
    <div className="page">
      <PageHeader
        title="Profile"
        subtitle="Manage your account and household preferences."
      />

      <section className="card">
        <div className="profile-head">
          <span className="avatar avatar-lg">{getInitials(profile.displayName)}</span>
          <div className="profile-head-text">
            <span className="profile-name">{profile.displayName}</span>
            <span className="profile-mail">{profile.email}</span>
          </div>
          <span
            className={`badge ${profile.googleConnected ? 'badge-success' : 'badge-warning'}`}
          >
            {profile.googleConnected ? 'Google connected' : 'Google not connected'}
          </span>
          <Link to="/login" className="btn btn-ghost">
            {profile.googleConnected ? 'Manage account' : 'Connect Google'}
          </Link>
        </div>
      </section>

      <ProfileForm profile={profile} onSave={updateProfile} />
    </div>
  )
}
