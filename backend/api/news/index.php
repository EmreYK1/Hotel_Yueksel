<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../models/News.php';
require_once __DIR__ . '/../../utils/Response.php';

// GET braucht keine Auth, POST/PUT/DELETE braucht Admin
// Kleiner Hinweis: News ist öffentlich lesbar, Schreiben/Löschen ist Admin-only.
$method = $_SERVER['REQUEST_METHOD'];

if ($method !== 'GET') {
    require_once __DIR__ . '/../../middleware/auth.php';
    $currentUser = requireAdmin();
}

$database = new Database();
$db = $database->getConnection();

if (!$db) {
    Response::serverError("Database connection failed");
}

$news = new News($db);

switch ($method) {
    case 'GET':
        $newsItems = $news->getAll();
        Response::success($newsItems);
        break;

    case 'POST':
        $data = json_decode(file_get_contents("php://input"));
        if ($data === null && json_last_error() !== JSON_ERROR_NONE) {
            Response::error("Invalid JSON body");
        }

        if (empty($data->title) || empty($data->content)) {
            Response::error("Title and content are required");
        }

        $news->title = $data->title;
        $news->content = $data->content;
        $news->image_path = $data->image_path ?? null;

        if ($news->create()) {
            Response::success([
                'id' => $news->id,
                'message' => 'News created successfully'
            ], "News created successfully", 201);
        } else {
            Response::serverError("Unable to create news");
        }
        break;

    case 'PUT':
        // ID aus URL (z.B. ?id=1)
        $id = $_GET['id'] ?? null;
        $id = filter_var($id, FILTER_VALIDATE_INT);

        if (!$id) {
            Response::error("News ID is required");
        }

        $existing = $news->getById($id);
        if (!$existing) {
            Response::notFound("News not found");
        }

        $data = json_decode(file_get_contents("php://input"));
        if ($data === null && json_last_error() !== JSON_ERROR_NONE) {
            Response::error("Invalid JSON body");
        }

        $title = $data->title ?? $existing['title'];
        $content = $data->content ?? $existing['content'];
        $imagePath = array_key_exists('image_path', (array) $data) ? ($data->image_path ?: null) : ($existing['image_path'] ?? null);

        if (empty($title) || empty($content)) {
            Response::error("Title and content are required");
        }

        $news->id = $id;
        $news->title = $title;
        $news->content = $content;
        $news->image_path = $imagePath;

        if ($news->update()) {
            Response::success(null, "News updated successfully");
        } else {
            Response::serverError("Unable to update news");
        }
        break;

    case 'DELETE':
        $id = $_GET['id'] ?? null;
        $id = filter_var($id, FILTER_VALIDATE_INT);

        if (!$id) {
            Response::error("News ID is required");
        }

        $existing = $news->getById($id);
        if (!$existing) {
            Response::notFound("News not found");
        }

        if ($news->delete($id)) {
            Response::success(null, "News deleted successfully");
        } else {
            Response::serverError("Unable to delete news");
        }
        break;

    default:
        Response::error("Method not allowed", 405);
}
?>
