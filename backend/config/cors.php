<?php
// CORS für Frontend ↔ Backend.
// Wichtig: nur hier setzen (nicht zusätzlich in .htaccess), sonst kommt im Browser "*, *" an.
// In Produktion CORS_ORIGIN auf die echte Domain setzen (nicht "*").
$origin = getenv('CORS_ORIGIN');
$requestOrigin = $_SERVER['HTTP_ORIGIN'] ?? '';

// Wenn ein Origin konfiguriert ist, spiegeln wir ihn (oder nutzen den Request-Origin, falls identisch).
if (!empty($origin)) {
    $allowOrigin = ($requestOrigin && $requestOrigin === $origin) ? $requestOrigin : $origin;
} else {
    $allowOrigin = '*';
}

header("Access-Control-Allow-Origin: " . $allowOrigin);
header("Vary: Origin");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

// Handle preflight OPTIONS request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}
?>
