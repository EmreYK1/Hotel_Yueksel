<?php
// DB-Verbindung (PDO) – Credentials kommen aus der `.env` (DB_HOST/DB_NAME/DB_USER/DB_PASS).
// Absichtlich ohne "magische" Defaults: wenn Env fehlt, soll es in Dev direkt auffallen.
class Database {
    private $host;
    private $db_name;
    private $username;
    private $password;
    public $conn;

    public function __construct() {
        // Keine unsicheren Defaults: Konfiguration MUSS über Environment kommen.
        $this->host = getenv('DB_HOST') ?: null;
        $this->db_name = getenv('DB_NAME') ?: null;
        $this->username = getenv('DB_USER') ?: null;
        $this->password = getenv('DB_PASS') ?: null;
    }

    public function getConnection() {
        $this->conn = null;

        try {
            if (!$this->host || !$this->db_name || !$this->username || $this->password === null) {
                error_log("Database config missing. Required env: DB_HOST, DB_NAME, DB_USER, DB_PASS");
                return null;
            }

            $this->conn = new PDO(
                "mysql:host=" . $this->host . ";dbname=" . $this->db_name . ";charset=utf8",
                $this->username,
                $this->password
            );
            $this->conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
            $this->conn->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
        } catch(PDOException $exception) {
            error_log("Connection error: " . $exception->getMessage());
            return null;
        }

        return $this->conn;
    }
}
?>
