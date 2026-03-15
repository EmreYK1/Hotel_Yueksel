<?php
class Reservation {
    private $conn;
    private $table = 'reservations';

    public $id;
    public $user_id;
    public $check_in_date;
    public $check_out_date;
    public $room_id;
    public $breakfast;
    public $parking;
    public $pets;
    public $status;
    public $created_at;

    public function __construct($db) {
        $this->conn = $db;
    }

    public function create() {
        $query = "INSERT INTO " . $this->table . " 
                  SET user_id=:user_id,
                      check_in_date=:check_in_date,
                      check_out_date=:check_out_date,
                      room_id=:room_id,
                      breakfast=:breakfast,
                      parking=:parking,
                      pets=:pets,
                      status=:status";

        $stmt = $this->conn->prepare($query);

        $this->status = $this->status ?? 'neu';
        $this->breakfast = $this->breakfast ?? 0;
        $this->parking = $this->parking ?? 0;
        $this->pets = $this->pets ?? 0;

        $stmt->bindParam(":user_id", $this->user_id);
        $stmt->bindParam(":check_in_date", $this->check_in_date);
        $stmt->bindParam(":check_out_date", $this->check_out_date);
        $stmt->bindParam(":room_id", $this->room_id);
        $stmt->bindParam(":breakfast", $this->breakfast);
        $stmt->bindParam(":parking", $this->parking);
        $stmt->bindParam(":pets", $this->pets);
        $stmt->bindParam(":status", $this->status);

        if($stmt->execute()) {
            $this->id = $this->conn->lastInsertId();
            return true;
        }
        return false;
    }

    public function getAll() {
        $query = "SELECT r.*, u.username, ro.room_type, ro.price
                  FROM " . $this->table . " r
                  LEFT JOIN users u ON r.user_id = u.id
                  LEFT JOIN rooms ro ON r.room_id = ro.id
                  ORDER BY r.created_at DESC";
        
        $stmt = $this->conn->prepare($query);
        $stmt->execute();

        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function getByUserId($user_id) {
        $query = "SELECT r.*, ro.room_type, ro.price
                  FROM " . $this->table . " r
                  LEFT JOIN rooms ro ON r.room_id = ro.id
                  WHERE r.user_id = :user_id
                  ORDER BY r.created_at DESC";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":user_id", $user_id);
        $stmt->execute();

        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function getById($id) {
        $query = "SELECT r.*, u.username, ro.room_type, ro.price
                  FROM " . $this->table . " r
                  LEFT JOIN users u ON r.user_id = u.id
                  LEFT JOIN rooms ro ON r.room_id = ro.id
                  WHERE r.id = :id
                  LIMIT 1";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":id", $id);
        $stmt->execute();

        return $stmt->fetch(PDO::FETCH_ASSOC);
    }

    public function update() {
        $query = "UPDATE " . $this->table . " 
                  SET check_in_date=:check_in_date,
                      check_out_date=:check_out_date,
                      room_id=:room_id,
                      breakfast=:breakfast,
                      parking=:parking,
                      pets=:pets,
                      status=:status
                  WHERE id=:id";

        $stmt = $this->conn->prepare($query);

        $stmt->bindParam(":check_in_date", $this->check_in_date);
        $stmt->bindParam(":check_out_date", $this->check_out_date);
        $stmt->bindParam(":room_id", $this->room_id);
        $stmt->bindParam(":breakfast", $this->breakfast);
        $stmt->bindParam(":parking", $this->parking);
        $stmt->bindParam(":pets", $this->pets);
        $stmt->bindParam(":status", $this->status);
        $stmt->bindParam(":id", $this->id);

        return $stmt->execute();
    }

    public function delete($id) {
        $query = "DELETE FROM " . $this->table . " WHERE id = :id";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":id", $id);

        return $stmt->execute();
    }

    public function isRoomAvailable($room_id, $check_in_date, $check_out_date, $exclude_reservation_id = null) {
        $query = "SELECT 1
                  FROM " . $this->table . "
                  WHERE room_id = :room_id
                    AND status != 'storniert'
                    AND NOT (check_out_date <= :check_in_date OR check_in_date >= :check_out_date)";

        if ($exclude_reservation_id !== null) {
            $query .= " AND id != :exclude_id";
        }

        $query .= " LIMIT 1";

        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":room_id", $room_id);
        $stmt->bindParam(":check_in_date", $check_in_date);
        $stmt->bindParam(":check_out_date", $check_out_date);

        if ($exclude_reservation_id !== null) {
            $stmt->bindParam(":exclude_id", $exclude_reservation_id);
        }

        $stmt->execute();
        $row = $stmt->fetch(PDO::FETCH_ASSOC);

        return !$row;
    }
}
?>
