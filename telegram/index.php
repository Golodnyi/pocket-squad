<?php
$root = __DIR__ . '/..';
$dist = $root . '/dist';

$mimeTypes = [
    '.html' => 'text/html; charset=utf-8',
    '.js'   => 'application/javascript; charset=utf-8',
    '.json' => 'application/json; charset=utf-8',
    '.wasm' => 'application/wasm',
    '.css'  => 'text/css; charset=utf-8',
    '.png'  => 'image/png',
    '.jpg'  => 'image/jpeg',
    '.svg'  => 'image/svg+xml',
];

$url = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$url = explode('?', $url)[0];

// Default to telegram index
if ($url === '/') {
    $url = '/telegram/index.php';
}

// Determine file path — check root first, then dist
$filePath = $root . $url;

// Security: prevent directory traversal
$realRoot = realpath($root);
$realPath = realpath($filePath);
if ($realRoot && $realPath && strpos($realPath, $realRoot) !== 0) {
    http_response_code(403);
    exit('Forbidden');
}

if (!file_exists($filePath)) {
    http_response_code(404);
    exit('Not found');
}

$ext = strtolower(pathinfo($filePath, PATHINFO_EXTENSION));
$contentType = $mimeTypes[$ext] ?? 'application/octet-stream';

header("Content-Type: $contentType");
header('Cache-Control: no-cache');
header('Access-Control-Allow-Origin: *');

readfile($filePath);
?>
