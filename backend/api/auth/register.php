<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../models/User.php';
require_once __DIR__ . '/../../utils/Response.php';
require_once __DIR__ . '/../../utils/JWT.php';

// POST /api/auth/register.php  { username, password }  → erstellt user + gibt direkt JWT zurück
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

$username = trim($data->username);

if ($username === '') {
    Response::error("Username and password are required");
}

if (strlen($username) > 50) {
    Response::error("Username must not be longer than 50 characters");
}

if (strlen($data->password) < 6) {
    Response::error("Password must be at least 6 characters");
}

if ($user->usernameExists($username)) {
    Response::error("Username already exists");
}

$user->username = $username;
$user->password = $data->password;
$user->role = 'user';
$user->status = 'active';

if ($user->create()) {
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
    ], "Registration successful", 201);
} else {
    Response::serverError("Unable to register user");
}
?>
