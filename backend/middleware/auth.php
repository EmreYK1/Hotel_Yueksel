<?php
require_once __DIR__ . '/../utils/JWT.php';
require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../models/User.php';

function getAuthorizationHeader() {
    if (function_exists('getallheaders')) {
        $headers = getallheaders();
        if (is_array($headers)) {
            foreach ($headers as $key => $value) {
                if (strcasecmp($key, 'Authorization') === 0) {
                    return $value;
                }
            }
        }
    }

    if (!empty($_SERVER['HTTP_AUTHORIZATION'])) {
        return $_SERVER['HTTP_AUTHORIZATION'];
    }
    if (!empty($_SERVER['REDIRECT_HTTP_AUTHORIZATION'])) {
        return $_SERVER['REDIRECT_HTTP_AUTHORIZATION'];
    }

    return null;
}

function getBearerToken($authHeader) {
    if (!$authHeader || !is_string($authHeader)) {
        return null;
    }

    if (preg_match('/^\s*Bearer\s+(.+)\s*$/i', $authHeader, $matches)) {
        return $matches[1];
    }

    $trimmed = trim($authHeader);
    return $trimmed !== '' ? $trimmed : null;
}

function requireAuth() {
    $authHeader = getAuthorizationHeader();
    $token = getBearerToken($authHeader);

    if (!$token) {
        Response::unauthorized("No token provided");
    }

    $decoded = JWT::decode($token);

    if (!$decoded) {
        Response::unauthorized("Invalid or expired token");
    }

    $database = new Database();
    $db = $database->getConnection();
    if (!$db) {
        Response::serverError("Database connection failed");
    }

    $userModel = new User($db);
    $user = $userModel->getById($decoded['id'] ?? null);

    if (!$user || ($user['status'] ?? null) !== 'active') {
        Response::unauthorized("User is no longer active");
    }

    return $user;
}

function requireAdmin() {
    $user = requireAuth();
    
    if ($user['role'] !== 'admin') {
        Response::forbidden("Admin access required");
    }

    return $user;
}
?>
