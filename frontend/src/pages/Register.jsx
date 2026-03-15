import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

const Register = () => {
  // Registrierung legt direkt einen User an und loggt danach automatisch ein.
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [capsLockOn, setCapsLockOn] = useState(false)
  const navigate = useNavigate()
  const { register } = useAuth()
  const toast = useToast()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (password.length < 6) {
      setError('Passwort muss mindestens 6 Zeichen lang sein')
      return
    }

    setLoading(true)

    const result = await register(username, password)

    if (result.success) {
      toast.success('Registrierung erfolgreich')
      navigate('/')
    } else {
      setError(result.error)
      toast.error(result.error || 'Registrierung fehlgeschlagen')
    }

    setLoading(false)
  }

  return (
    <div className="container">
      <div className="auth-form">
        <h1>Registrierung</h1>
        {error && <div className="error-message">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="username">Benutzername:</label>
            <input
              type="text"
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              autoComplete="username"
            />
          </div>
          <div className="form-group">
            <label htmlFor="password">Passwort:</label>
            <div className="input-with-action">
              <input
                type={showPassword ? 'text' : 'password'}
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyUp={(e) => setCapsLockOn(e.getModifierState?.('CapsLock'))}
                required
                minLength="6"
                autoComplete="new-password"
              />
              <button
                type="button"
                className="input-action"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Passwort verbergen' : 'Passwort anzeigen'}
              >
                {showPassword ? 'Verbergen' : 'Anzeigen'}
              </button>
            </div>
            {capsLockOn ? <div className="field-note">Hinweis: Caps Lock ist aktiv.</div> : null}
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Registrieren...' : 'Registrieren'}
          </button>
        </form>
        <p>
          Bereits ein Konto? <Link to="/login">Jetzt anmelden</Link>
        </p>
      </div>
    </div>
  )
}

export default Register
