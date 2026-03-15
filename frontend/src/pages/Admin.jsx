import { useState, useEffect } from 'react'
import { reservationsAPI, usersAPI } from '../services/api'
import { useToast } from '../context/ToastContext'

const Admin = () => {
  // Admin-Seite ist bewusst read-only (Listen), damit’s für die Demo stabil bleibt.
  const [reservations, setReservations] = useState([])
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const toast = useToast()

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [reservationsRes, usersRes] = await Promise.all([
        reservationsAPI.getAll(),
        usersAPI.getAll(),
      ])

      if (reservationsRes.success) {
        setReservations(reservationsRes.data)
      }
      if (usersRes.success) {
        setUsers(usersRes.data)
      }
    } catch (error) {
      console.error('Fehler beim Laden:', error)
      toast.error(error.message || 'Admin-Daten konnten nicht geladen werden')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="container">
        <p className="loading">Lädt...</p>
      </div>
    )
  }

  return (
    <div className="container">
      <h1>Admin Dashboard</h1>

      <section className="admin-section">
        <h2>Alle Reservierungen ({reservations.length})</h2>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Benutzer</th>
                <th>Check-in</th>
                <th>Check-out</th>
                <th>Zimmer</th>
                <th>Status</th>
                <th>Preis</th>
              </tr>
            </thead>
            <tbody>
              {reservations.map((res) => (
                <tr key={res.id}>
                  <td>{res.id}</td>
                  <td>{res.username || '-'}</td>
                  <td>{res.check_in_date}</td>
                  <td>{res.check_out_date}</td>
                  <td>{res.room_type || '-'}</td>
                  <td>
                    <span className={`status-${res.status}`}>{res.status}</span>
                  </td>
                  <td>{res.price}€</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="admin-section">
        <h2>Alle Benutzer ({users.length})</h2>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Benutzername</th>
                <th>Rolle</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td>{user.id}</td>
                  <td>{user.username}</td>
                  <td>{user.role}</td>
                  <td>{user.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}

export default Admin
