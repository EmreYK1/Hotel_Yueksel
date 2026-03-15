# Architektur – Hotel Yüksel

## Überblick

Das Projekt besteht aus drei Docker-Containern: React-Frontend (Nginx), PHP-Backend (Apache) und MySQL-Datenbank. Die Kommunikation läuft über HTTP bzw. eine kleine REST-API, die Authentifizierung über JWT.

```
Frontend (React)  →  Backend (PHP REST API)  →  MySQL
Port 8080             Port 8081                  Port 3306
```

Die Trennung in Frontend, Backend und Datenbank macht das Projekt übersichtlicher. Frontend und Backend können unabhängig voneinander entwickelt werden, und die Datenbank bleibt als eigene Schicht sauber getrennt.

## Ordnerstruktur

```
frontend/src/
├── components/        # Navbar, Footer, ProtectedRoute
├── pages/             # Home, Login, Register, Reservations, Profile, Admin
├── services/api.js    # Axios-Instanz + alle API-Funktionen
├── context/           # AuthContext, ToastContext
└── styles/index.css

backend/
├── api/
│   ├── auth/          # login.php, register.php, me.php
│   ├── reservations/  # index.php, detail.php
│   ├── rooms/         # index.php
│   ├── users/         # index.php
│   └── news/          # index.php
├── models/            # User.php, Reservation.php, Room.php, News.php
├── middleware/auth.php
├── config/            # database.php, cors.php
└── utils/             # JWT.php, Response.php
```

## Wichtige Bereiche

- `frontend/src/pages` enthält die einzelnen Seiten
- `frontend/src/components` enthält wiederverwendbare UI-Komponenten
- `frontend/src/services/api.js` bündelt alle Requests an das Backend
- `backend/api` enthält die Endpunkte
- `backend/models` kümmert sich um den Datenbankzugriff
- `backend/middleware/auth.php` prüft geschützte Requests

## API-Endpoints

```
/api/auth
  POST /login.php
  POST /register.php
  GET  /me.php

/api/reservations
  GET    /index.php
  POST   /index.php
  GET    /detail.php?id=X
  PUT    /detail.php?id=X
  DELETE /detail.php?id=X

/api/rooms
  GET /index.php?check_in=X&check_out=Y

/api/users
  GET /index.php

/api/news
  GET  /index.php
  POST /index.php
```

Die meisten Endpoints außer Login und Registrierung brauchen einen `Authorization: Bearer <token>`-Header.

## Auth-Ablauf

1. POST `/api/auth/login.php` → gibt JWT zurück
2. Token wird in `localStorage` gespeichert
3. `api.js` fügt den Token automatisch per Interceptor an jeden Request
4. Backend validiert Token in `middleware/auth.php`
5. Nach 24h läuft der Token ab → neu einloggen

## Response-Format

Die API antwortet überall im gleichen Format:

```json
{ "success": true, "message": "...", "data": { ... } }
{ "success": false, "message": "Fehlermeldung", "errors": null }
```

## Frontend-Routing

```
/                → Home (News)
/login           → Login
/register        → Registrierung
/reservations    → Reservierungen (Login erforderlich)
/profile         → Profil (Login erforderlich)
/admin           → Admin-Dashboard (nur Admin)
```

Geschützte Routen werden über `ProtectedRoute.jsx` abgesichert.
