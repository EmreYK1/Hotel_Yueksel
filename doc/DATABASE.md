# Datenbank – Hotel Yüksel

Das Projekt nutzt MySQL 8.0. Die Datenbank heißt `hoteldb` und ist bewusst überschaubar gehalten, weil sie nur die Kernfunktionen des Projekts abbildet: Benutzer, Zimmer, Reservierungen und News.

## Überblick

Es gibt vier zentrale Tabellen:

- `users` für Login und Rollen
- `rooms` für die verfügbaren Zimmer
- `reservations` für die eigentlichen Buchungen
- `news_posts` für Inhalte auf der Startseite

Die wichtigste Tabelle ist `reservations`, weil dort Benutzer und Zimmer zusammenlaufen.

## Tabellen

### users

In `users` werden die Benutzerkonten gespeichert. Darüber laufen Login, Rollenprüfung und der Zugriff auf geschützte Bereiche.

| Feld | Typ | Beschreibung |
|------|-----|--------------|
| id | INT AUTO_INCREMENT | Primärschlüssel |
| username | VARCHAR(50) | Benutzername, sollte eindeutig sein |
| password | VARCHAR(255) | gehashter Passwortwert |
| role | ENUM('admin','user') | Rolle des Benutzers |
| status | ENUM('active','inactive') | Kontostatus, Standard ist `active` |

### rooms

In `rooms` stehen die Zimmer mit Typ, Preis und dem Zeitraum, in dem sie grundsätzlich buchbar sind.

| Feld | Typ | Beschreibung |
|------|-----|--------------|
| id | INT AUTO_INCREMENT | Primärschlüssel |
| room_number | VARCHAR(10) | z. B. `101` |
| room_type | VARCHAR(50) | z. B. Einzelzimmer oder Doppelzimmer |
| price | DECIMAL(10,2) | Preis pro Nacht |
| available_from | DATE | frühestes Buchungsdatum |
| available_to | DATE | letztes Buchungsdatum |

### reservations

In `reservations` werden alle Buchungen gespeichert. Dort landen auch die gewählten Extras wie Frühstück, Parkplatz und Haustiere.

| Feld | Typ | Beschreibung |
|------|-----|--------------|
| id | INT AUTO_INCREMENT | Primärschlüssel |
| user_id | INT | Verweis auf `users.id` |
| room_id | INT | Verweis auf `rooms.id` |
| check_in_date | DATE | Anreisedatum |
| check_out_date | DATE | Abreisedatum |
| breakfast | TINYINT(1) | Frühstück ja/nein |
| parking | TINYINT(1) | Parkplatz ja/nein |
| pets | TINYINT(1) | Haustiere ja/nein |
| status | ENUM('neu','bestätigt','storniert') | aktueller Stand der Reservierung |
| created_at | TIMESTAMP | Zeitpunkt der Erstellung |

### news_posts

`news_posts` ist für die Inhalte auf der Startseite gedacht. Gespeichert werden Titel, Text und optional ein Bildpfad.

| Feld | Typ | Beschreibung |
|------|-----|--------------|
| id | INT AUTO_INCREMENT | Primärschlüssel |
| title | VARCHAR(255) | Überschrift des Beitrags |
| content | TEXT | eigentlicher Inhalt |
| image_path | VARCHAR(255) | optionaler Pfad oder Link zu einem Bild |
| date | TIMESTAMP | Veröffentlichungsdatum |

## Beziehungen

Die wichtigste Beziehung ist die zwischen Benutzer und Reservierung:

- `reservations.user_id` → `users.id`
- `reservations.room_id` → `rooms.id`

Für `user_id` ist ein Fremdschlüssel vorhanden. Bei `room_id` wird die Gültigkeit aktuell im Code geprüft, nicht direkt per Datenbank-Constraint.

## Wie die Tabellen zusammenhängen

Wenn ein Benutzer eine Reservierung anlegt, passiert im Hintergrund ungefähr Folgendes:

1. Der Benutzer wählt ein Datum und ein Zimmer im Frontend.
2. Das Backend prüft, ob das Zimmer in diesem Zeitraum noch frei ist.
3. Wenn alles passt, wird ein Eintrag in `reservations` erstellt.
4. Über `user_id` und `room_id` kann die Reservierung später wieder dem Benutzer und dem Zimmer zugeordnet werden.

## Beispielabfragen

```sql
-- Reservierungen eines Benutzers
SELECT r.*, ro.room_type, ro.price
FROM reservations r
JOIN rooms ro ON r.room_id = ro.id
WHERE r.user_id = 1;

-- Verfügbare Zimmer für einen Zeitraum
SELECT * FROM rooms
WHERE id NOT IN (
    SELECT room_id FROM reservations
    WHERE status != 'storniert'
    AND NOT (check_out_date <= '2025-02-01' OR check_in_date >= '2025-02-10')
)
AND available_from <= '2025-02-01'
AND available_to >= '2025-02-10';

-- Offene Reservierungen für die Admin-Ansicht
SELECT r.id, u.username, r.check_in_date, r.check_out_date, ro.room_type, r.status
FROM reservations r
JOIN users u ON r.user_id = u.id
JOIN rooms ro ON r.room_id = ro.id
WHERE r.status = 'neu'
ORDER BY r.created_at DESC;
```

## Backup

Für ein schnelles Backup oder Restore kann direkt aus dem laufenden Docker-Container gearbeitet werden:

```bash
# Backup erstellen
docker exec hotel-db mysqldump -u root -p<PASSWORT> hoteldb > backup.sql

# Backup wiederherstellen
docker exec -i hotel-db mysql -u root -p<PASSWORT> hoteldb < backup.sql
```
