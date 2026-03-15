import { useAuth } from '../context/AuthContext'

const Profile = () => {
  const { user } = useAuth()

  // Profil ist aktuell nur read-only (reicht für Demo/Projekt).
  return (
    <div className="container">
      <h1>Mein Profil</h1>
      <div className="profile-card">
        <p>
          <strong>Benutzername:</strong> {user.username}
        </p>
        <p>
          <strong>Rolle:</strong>{' '}
          {user.role === 'admin' ? 'Administrator' : 'Benutzer'}
        </p>
        <p>
          <strong>Status:</strong> {user.status}
        </p>
      </div>
    </div>
  )
}

export default Profile
