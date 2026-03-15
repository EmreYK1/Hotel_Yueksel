<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../models/User.php';
require_once __DIR__ . '/../../utils/Response.php';
require_once __DIR__ . '/../../utils/JWT.php';

$database = new Database();
$db = $database->getConnection();

if (!$db) {
    Response::serverError("Database connection failed");
}

$user = new User($db);

$data = json_decode(file_get_contents("php://input"));

if (empty($data->username) || empty($data->password)) {
    Response::error("Username and password are required");
}

if ($user->login($data->username, $data->password)) {
    $token = JWT::encode([
        'id' => $user->id,
        'username' => $user->username,
        'role' => $user->role
    ]);

    Response::success([
        'token' => $token,
        'user' => [
            'id' => $user->id,
            'username' => $user->username,
            'role' => $user->role
        ]
    ], "Login successful");
} else {
    Response::error("Invalid username or password", 401);
}
?>
