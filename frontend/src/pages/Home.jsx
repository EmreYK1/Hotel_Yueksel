import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { newsAPI } from '../services/api'
import { useToast } from '../context/ToastContext'

const Home = () => {
  const [news, setNews] = useState([])
  const [loading, setLoading] = useState(true)
  const toast = useToast()

  useEffect(() => {
    loadNews()
  }, [])

  const loadNews = async () => {
    try {
      const response = await newsAPI.getAll()
      if (response.success) {
        setNews(response.data)
      }
    } catch (error) {
      console.error('Fehler beim Laden der News:', error)
      toast.error(error.message || 'News konnten nicht geladen werden')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container">
      <section className="hero">
        <h1>Willkommen im Hotel Yüksel</h1>
        <p>Ihr erstklassiges Hotel für einen unvergesslichen Aufenthalt</p>
        <Link to="/reservations" className="btn btn-primary">
          Jetzt reservieren
        </Link>
      </section>

      <section className="news">
        <h2>Aktuelle News</h2>
        {loading ? (
          <div className="news-grid">
            {[0, 1, 2].map((i) => (
              <div key={i} className="skeleton skeleton-card" />
            ))}
          </div>
        ) : news.length > 0 ? (
          <div className="news-grid">
            {news.map((item) => (
              <div key={item.id} className="news-item">
                {item.image_path && (
                  <img src={item.image_path} alt={item.title} />
                )}
                <div className="news-item-content">
                  <h3>{item.title}</h3>
                  <p>{item.content}</p>
                  <small>{new Date(item.date).toLocaleDateString('de-DE')}</small>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p>Keine News verfügbar</p>
        )}
      </section>
    </div>
  )
}

export default Home
