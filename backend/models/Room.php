<?php
class Room {
    private $conn;
    private $table = 'rooms';
    // Room-Model: getAvailable() filtert nach Datum + bestehenden Reservierungen.

    public $id;
    public $room_number;
    public $room_type;
    public $price;
    public $available_from;
    public $available_to;

    public function __construct($db) {
        $this->conn = $db;
    }

    public function getAll() {
        $query = "SELECT * FROM " . $this->table . " ORDER BY id";
        
        $stmt = $this->conn->prepare($query);
        $stmt->execute();

        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function getById($id) {
        $query = "SELECT * FROM " . $this->table . " WHERE id = :id LIMIT 1";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":id", $id);
        $stmt->execute();

        return $stmt->fetch(PDO::FETCH_ASSOC);
    }

    public function getAvailable($check_in, $check_out) {
        $query = "SELECT * FROM " . $this->table . " 
                  WHERE id NOT IN (
                      SELECT room_id FROM reservations 
                      WHERE status != 'storniert'
                      AND NOT (check_out_date <= :check_in OR check_in_date >= :check_out)
                  )
                  AND available_from <= :check_in
                  AND available_to >= :check_out
                  ORDER BY id";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":check_in", $check_in);
        $stmt->bindParam(":check_out", $check_out);
        $stmt->execute();

        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }
}
?>
