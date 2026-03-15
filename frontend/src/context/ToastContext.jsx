import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'

const ToastContext = createContext(null)

// Mini-Toast-System (ohne extra Lib), damit man überall gleiche Meldungen hat.
export const useToast = () => {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within ToastProvider')
  return ctx
}

const DEFAULT_DURATION_MS = 3500

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([])
  const idRef = useRef(0)

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const showToast = useCallback(
    ({ type = 'info', title = '', message = '', durationMs = DEFAULT_DURATION_MS } = {}) => {
      idRef.current += 1
      const id = String(idRef.current)

      const toast = {
        id,
        type,
        title,
        message,
      }

      setToasts((prev) => [...prev, toast])

      if (durationMs > 0) {
        window.setTimeout(() => removeToast(id), durationMs)
      }

      return id
    },
    [removeToast]
  )

  const api = useMemo(
    () => ({
      show: showToast,
      success: (message, opts) => showToast({ type: 'success', message, ...opts }),
      error: (message, opts) => showToast({ type: 'error', message, ...opts }),
      info: (message, opts) => showToast({ type: 'info', message, ...opts }),
      remove: removeToast,
    }),
    [removeToast, showToast]
  )

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="toast-viewport" role="region" aria-label="Benachrichtigungen">
        {toasts.map((t) => (
          <div key={t.id} className={`toast toast-${t.type}`} role="status" aria-live="polite">
            <div className="toast-body">
              {t.title ? <div className="toast-title">{t.title}</div> : null}
              <div className="toast-message">{t.message}</div>
            </div>
            <button
              type="button"
              className="toast-close"
              aria-label="Toast schließen"
              onClick={() => removeToast(t.id)}
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

