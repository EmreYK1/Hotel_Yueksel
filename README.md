# Hotel Yüksel

`Hotel Yüksel` ist ein Semesterprojekt zur Verwaltung eines kleinen Hotelbetriebs. Die Anwendung besteht aus einem React-Frontend für Gäste und Admins sowie einem PHP-Backend mit MySQL-Datenbank.

Das Projekt ist nützlich, weil es typische Abläufe eines kleinen Hotelbetriebs in einer kompakten Anwendung zusammenfasst. Gäste können Zimmer online anfragen und buchen, während die Verwaltung Reservierungen und Benutzer zentral im Blick behält. Dadurch zeigt das Projekt nicht nur die technische Umsetzung einer Full-Stack-Anwendung, sondern auch einen praxisnahen Anwendungsfall.

## Funktionen

Für Gäste:

- Registrierung und Login
- verfügbare Zimmer nach Datum anzeigen
- Reservierungen mit Zusatzleistungen anlegen
- eigene Reservierungen einsehen
- Profilseite mit den wichtigsten Benutzerdaten

Für Admins:

- Übersicht über alle Reservierungen
- Übersicht über alle Benutzer
- Zugriff auf geschützte Admin-Seiten

## Verwendete Technologien

- Frontend: React, Vite, React Router, Axios
- Backend: PHP 8.2, Apache, PDO
- Datenbank: MySQL 8.0
- Authentifizierung: JWT
- Lokaler Start über Docker Compose

## Projektaufbau

```text
Hotel_Yüksel/
├── frontend/              # React-Frontend
├── backend/               # PHP REST API
├── docker-compose.yml     # startet alle Container
├── init.sql               # Datenbank-Schema + Testdaten
├── README.md
└── doc/
    ├── ARCHITECTURE.md
    └── DATABASE.md
```

## Projekt starten

Am einfachsten läuft das Projekt über Docker:

```bash
docker compose up -d --build
```

Beim ersten Start kann es kurz dauern, bis die Datenbank fertig initialisiert ist. Danach ist das Projekt unter folgenden Adressen erreichbar:

| Dienst | URL |
|--------|-----|
| Frontend | http://localhost:8080 |
| Backend API | http://localhost:8081/api |
| phpMyAdmin | http://localhost:8082 |

## Test-Login

Für einen schnellen Test ist ein Admin-Benutzer vorhanden:

- Benutzername: `admin`
- Passwort: `admin`

## Kurz zum Aufbau

Das Frontend kommuniziert per HTTP mit dem PHP-Backend. Das Backend verarbeitet die Anfragen, prüft bei geschützten Routen den JWT-Token und greift dann über PDO auf die MySQL-Datenbank zu.

Mehr Details dazu stehen in `doc/ARCHITECTURE.md`.

## Entwicklung ohne Docker

Das Frontend kann auch separat gestartet werden:

```bash
cd frontend
npm install
npm run dev
```

Dann läuft es lokal auf `http://localhost:3000`.

Für das Backend braucht man in dem Fall zusätzlich eine lokale PHP-/Apache-Umgebung und eine MySQL-Datenbank mit dem Schema aus `init.sql`.

## Hinweise

- Falls ein Port schon belegt ist, können die Ports in `docker-compose.yml` angepasst werden.
- Wenn nach Änderungen etwas nicht lädt, helfen oft `docker compose logs frontend` oder `docker compose logs backend`.
- Falls die Datenbank komplett zurückgesetzt werden soll: `docker compose down -v`

## Weitere Dokumentation

- `doc/ARCHITECTURE.md` enthält einen Überblick über Aufbau, Routing und API
- `doc/DATABASE.md` beschreibt Tabellen, Beziehungen und wichtige SQL-Abfragen

---

Entwickelt von Emre Can Yüksel
