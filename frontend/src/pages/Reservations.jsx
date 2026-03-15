import { useMemo, useRef, useState, useEffect } from 'react'
import { reservationsAPI, roomsAPI } from '../services/api'
import { useToast } from '../context/ToastContext'

const Reservations = () => {
  // Reservieren-Seite: bewusst „einfach“ (Heute→Morgen Default, Zimmer werden nach Datum gefiltert).
  const [reservations, setReservations] = useState([])
  const [rooms, setRooms] = useState([])
  const [loadingReservations, setLoadingReservations] = useState(true)
  const [loadingRooms, setLoadingRooms] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')
  const [formData, setFormData] = useState({
    check_in_date: '',
    check_out_date: '',
    room_id: '',
    breakfast: false,
    parking: false,
    pets: false,
  })
  const toast = useToast()
  const latestRoomsRequestRef = useRef(0)

  const formatLocalDate = (date) => {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  }

  const todayISO = formatLocalDate(new Date())

  const addDaysISO = (iso, days) => {
    const d = new Date(iso + 'T00:00:00')
    d.setDate(d.getDate() + days)
    return formatLocalDate(d)
  }

  useEffect(() => {
    loadReservations()
  }, [])

  useEffect(() => {
    setFormData((prev) => {
      if (prev.check_in_date || prev.check_out_date) return prev
      return { ...prev, check_in_date: todayISO, check_out_date: addDaysISO(todayISO, 1) }
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const loadReservations = async () => {
    try {
      const reservationsRes = await reservationsAPI.getAll()
      if (reservationsRes.success) {
        setReservations(reservationsRes.data)
      }
    } catch (error) {
      console.error('Fehler beim Laden:', error)
      toast.error(error.message || 'Reservierungen konnten nicht geladen werden')
    } finally {
      setLoadingReservations(false)
    }
  }

  const loadRooms = async (checkIn, checkOut) => {
    if (!checkIn || !checkOut) return
    const requestId = latestRoomsRequestRef.current + 1
    latestRoomsRequestRef.current = requestId
    setLoadingRooms(true)
    try {
      const roomsRes = await roomsAPI.getAll(checkIn, checkOut)
      if (latestRoomsRequestRef.current !== requestId) return

      if (roomsRes.success) {
        setRooms(roomsRes.data)
      } else {
        setRooms([])
      }
    } catch (error) {
      if (latestRoomsRequestRef.current !== requestId) return
      console.error('Fehler beim Laden der Zimmer:', error)
      setRooms([])
      toast.error(error.message || 'Zimmer konnten nicht geladen werden')
    } finally {
      if (latestRoomsRequestRef.current === requestId) {
        setLoadingRooms(false)
      }
    }
  }

  // Zimmer live nach Datum laden
  useEffect(() => {
    const { check_in_date, check_out_date } = formData
    if (!check_in_date || !check_out_date) return
    if (check_out_date <= check_in_date) {
      setFormData((prev) => ({
        ...prev,
        check_out_date: addDaysISO(check_in_date, 1),
        room_id: '',
      }))
      return
    }
    loadRooms(check_in_date, check_out_date)
    // reset selection if dates changed
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData.check_in_date, formData.check_out_date])

  const nextWeekendRange = () => {
    const now = new Date()
    const day = now.getDay() // 0=So ... 5=Fr ... 6=Sa
    const daysUntilFriday = (5 - day + 7) % 7
    const friday = new Date(now)
    friday.setDate(now.getDate() + daysUntilFriday)
    const checkIn = formatLocalDate(friday)
    const checkOut = addDaysISO(checkIn, 2)
    return { checkIn, checkOut }
  }

  const selectedRoom = useMemo(
    () => rooms.find((r) => String(r.id) === String(formData.room_id)),
    [rooms, formData.room_id]
  )

  const nights = useMemo(() => {
    if (!formData.check_in_date || !formData.check_out_date) return 0
    const a = new Date(formData.check_in_date + 'T00:00:00')
    const b = new Date(formData.check_out_date + 'T00:00:00')
    const diff = Math.round((b - a) / (1000 * 60 * 60 * 24))
    return diff > 0 ? diff : 0
  }, [formData.check_in_date, formData.check_out_date])

  const extras = useMemo(() => {
    const breakfastPerNight = 10
    const parkingPerNight = 5
    const petsPerStay = 15
    return { breakfastPerNight, parkingPerNight, petsPerStay }
  }, [])

  const pricing = useMemo(() => {
    const basePerNight = selectedRoom ? Number(selectedRoom.price || 0) : 0
    const base = basePerNight * nights
    const breakfast = formData.breakfast ? extras.breakfastPerNight * nights : 0
    const parking = formData.parking ? extras.parkingPerNight * nights : 0
    const pets = formData.pets ? extras.petsPerStay : 0
    const total = base + breakfast + parking + pets
    return { basePerNight, base, breakfast, parking, pets, total }
  }, [extras, formData.breakfast, formData.parking, formData.pets, nights, selectedRoom])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError('')

    // Validierung: Check-out muss nach Check-in sein
    if (formData.check_out_date <= formData.check_in_date) {
      setFormError('Check-out Datum muss nach Check-in Datum liegen.')
      return
    }

    // Validierung: Check-in darf nicht in der Vergangenheit liegen
    if (formData.check_in_date < todayISO) {
      setFormError('Check-in Datum darf nicht in der Vergangenheit liegen.')
      return
    }

    if (!formData.room_id) {
      setFormError('Bitte wählen Sie ein verfügbares Zimmer aus.')
      return
    }

    try {
      setSubmitting(true)
      const data = {
        ...formData,
        breakfast: formData.breakfast ? 1 : 0,
        parking: formData.parking ? 1 : 0,
        pets: formData.pets ? 1 : 0,
      }

      const response = await reservationsAPI.create(data)
      if (response.success) {
        toast.success('Reservierung erfolgreich!')
        await loadReservations()
        // Reset form
        setFormData({
          check_in_date: '',
          check_out_date: '',
          room_id: '',
          breakfast: false,
          parking: false,
          pets: false,
        })
        setRooms([])
      }
    } catch (error) {
      setFormError(error.message || 'Reservierung fehlgeschlagen')
      toast.error(error.message || 'Reservierung fehlgeschlagen')
    } finally {
      setSubmitting(false)
    }
  }

  if (loadingReservations) {
    return (
      <div className="container">
        <p className="loading">Lädt...</p>
      </div>
    )
  }

  return (
    <div className="container">
      <h1>Zimmer reservieren</h1>
      <div className="reservation-layout">
        <form onSubmit={handleSubmit} className="reservation-form reservation-form-compact">
          <h2>Reservierung</h2>
          {formError && <div className="error-message">{formError}</div>}

          <div className="form-group">
            <label>Check-in:</label>
            <input
              type="date"
              value={formData.check_in_date}
              min={todayISO}
              onChange={(e) => {
                const nextCheckIn = e.target.value
                setFormData((prev) => {
                  const next = { ...prev, check_in_date: nextCheckIn }
                  // Auto-Adjust: wenn Check-out ungültig, setze +1 Tag
                  if (next.check_out_date && next.check_out_date <= nextCheckIn) {
                    next.check_out_date = addDaysISO(nextCheckIn, 1)
                  }
                  next.room_id = ''
                  return next
                })
              }}
              required
            />
            <div className="field-hint">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() =>
                  setFormData((p) => ({
                    ...p,
                    check_in_date: todayISO,
                    check_out_date: addDaysISO(todayISO, 1),
                    room_id: '',
                  }))
                }
              >
                Heute
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  const tomorrow = addDaysISO(todayISO, 1)
                  setFormData((p) => ({
                    ...p,
                    check_in_date: tomorrow,
                    check_out_date: addDaysISO(tomorrow, 1),
                    room_id: '',
                  }))
                }}
              >
                Morgen
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  const { checkIn, checkOut } = nextWeekendRange()
                  setFormData((p) => ({
                    ...p,
                    check_in_date: checkIn,
                    check_out_date: checkOut,
                    room_id: '',
                  }))
                }}
              >
                Wochenende
              </button>
            </div>
          </div>

          <div className="form-group">
            <label>Check-out:</label>
            <input
              type="date"
              value={formData.check_out_date}
              min={formData.check_in_date ? addDaysISO(formData.check_in_date, 1) : addDaysISO(todayISO, 1)}
              onChange={(e) => {
                const next = e.target.value
                setFormData((prev) => {
                  const checkIn = prev.check_in_date || todayISO
                  // Simpel: immer mind. 1 Nacht
                  const fixed = !next || next <= checkIn ? addDaysISO(checkIn, 1) : next
                  return { ...prev, check_out_date: fixed, room_id: '' }
                })
              }}
              required
            />
          </div>

          <div className="form-group">
            <label>Verfügbares Zimmer:</label>
            <select
              value={formData.room_id}
              onChange={(e) => setFormData((prev) => ({ ...prev, room_id: e.target.value }))}
              disabled={!formData.check_in_date || !formData.check_out_date || loadingRooms}
              required
            >
              <option value="">
                {!formData.check_in_date || !formData.check_out_date
                  ? 'Bitte zuerst Datum auswählen'
                  : loadingRooms
                    ? 'Lädt verfügbare Zimmer...'
                    : rooms.length > 0
                      ? 'Zimmer auswählen'
                      : 'Keine Zimmer verfügbar'}
              </option>
              {rooms.map((room) => (
                <option key={room.id} value={room.id}>
                  {room.room_type} – {room.price}€/Nacht
                </option>
              ))}
            </select>
            {formData.check_in_date && formData.check_out_date && !loadingRooms && rooms.length === 0 ? (
              <div className="field-note">Tipp: Andere Daten wählen – dann erscheinen verfügbare Zimmer.</div>
            ) : null}
          </div>

          <div className="form-group checkbox-group">
            <label>
              <input
                type="checkbox"
                checked={formData.breakfast}
                onChange={(e) => setFormData((prev) => ({ ...prev, breakfast: e.target.checked }))}
              />
              Frühstück (+{extras.breakfastPerNight}€/Nacht)
            </label>
            <label>
              <input
                type="checkbox"
                checked={formData.parking}
                onChange={(e) => setFormData((prev) => ({ ...prev, parking: e.target.checked }))}
              />
              Parkplatz (+{extras.parkingPerNight}€/Nacht)
            </label>
            <label>
              <input
                type="checkbox"
                checked={formData.pets}
                onChange={(e) => setFormData((prev) => ({ ...prev, pets: e.target.checked }))}
              />
              Haustiere (+{extras.petsPerStay}€ einmalig)
            </label>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={
              submitting ||
              loadingRooms ||
              !formData.check_in_date ||
              !formData.check_out_date ||
              !formData.room_id
            }
          >
            {submitting ? 'Wird reserviert...' : 'Reservieren'}
          </button>
        </form>

        <aside className="reservation-summary">
          <h2>Zusammenfassung</h2>
          <div className="summary-row">
            <span>Zeitraum</span>
            <strong>
              {formData.check_in_date && formData.check_out_date
                ? `${formData.check_in_date} → ${formData.check_out_date}`
                : '—'}
            </strong>
          </div>
          <div className="summary-row">
            <span>Nächte</span>
            <strong>{nights || '—'}</strong>
          </div>
          <div className="summary-row">
            <span>Zimmer</span>
            <strong>{selectedRoom ? selectedRoom.room_type : '—'}</strong>
          </div>
          <hr />
          <div className="summary-row">
            <span>Zimmerpreis</span>
            <strong>
              {pricing.basePerNight ? `${pricing.basePerNight}€ × ${nights} = ${pricing.base}€` : '—'}
            </strong>
          </div>
          <div className="summary-row">
            <span>Frühstück</span>
            <strong>{pricing.breakfast ? `${pricing.breakfast}€` : '—'}</strong>
          </div>
          <div className="summary-row">
            <span>Parkplatz</span>
            <strong>{pricing.parking ? `${pricing.parking}€` : '—'}</strong>
          </div>
          <div className="summary-row">
            <span>Haustiere</span>
            <strong>{pricing.pets ? `${pricing.pets}€` : '—'}</strong>
          </div>
          <div className="summary-total">
            <span>Gesamt</span>
            <strong>{pricing.total ? `${pricing.total}€` : '—'}</strong>
          </div>
        </aside>
      </div>

      <hr />

      <h2>Meine Reservierungen</h2>
      {reservations.length > 0 ? (
        <div className="reservations-list">
          {reservations.map((res) => (
            <div key={res.id} className="reservation-card">
              <h3>{res.room_type || 'Zimmer'}</h3>
              <p>
                <strong>Check-in:</strong> {res.check_in_date}
              </p>
              <p>
                <strong>Check-out:</strong> {res.check_out_date}
              </p>
              <p>
                <strong>Status:</strong> {res.status}
              </p>
              <p>
                <strong>Preis:</strong> {res.price}€/Nacht
              </p>
              {res.breakfast === 1 && <span className="badge">Frühstück</span>}
              {res.parking === 1 && <span className="badge">Parkplatz</span>}
              {res.pets === 1 && <span className="badge">Haustiere</span>}
            </div>
          ))}
        </div>
      ) : (
        <p>Noch keine Reservierungen vorhanden</p>
      )}
    </div>
  )
}

export default Reservations
