<?php
// Hetzner _next 403 Bypass Proxy
$request_uri = $_SERVER['REQUEST_URI'];

// Remove query strings
$path = parse_url($request_uri, PHP_URL_PATH);

// If the request is for something inside _next/
if (strpos($path, '/_next/') === 0) {
    // Look up the actual local file
    $local_path = __DIR__ . $path;
    
    if (file_exists($local_path)) {
        $ext = pathinfo($local_path, PATHINFO_EXTENSION);
        $mime_types = [
            'css' => 'text/css',
            'js' => 'application/javascript',
            'json' => 'application/json',
            'png' => 'image/png',
            'jpg' => 'image/jpeg',
            'jpeg' => 'image/jpeg',
            'webp' => 'image/webp',
            'svg' => 'image/svg+xml',
            'woff' => 'font/woff',
            'woff2' => 'font/woff2'
        ];
        
        $mime = isset($mime_types[$ext]) ? $mime_types[$ext] : mime_content_type($local_path);
        header("Content-Type: $mime");
        header("Cache-Control: public, max-age=31536000, immutable");
        readfile($local_path);
        exit;
    } else {
        header("HTTP/1.1 404 Not Found");
        echo "404 Not Found";
        exit;
    }
}

// Otherwise, if it's the root or another HTML page
$html_path = __DIR__ . $path;
if (is_dir($html_path)) {
    $html_path = rtrim($html_path, '/') . '/index.html';
} elseif (!file_exists($html_path) && !preg_match('/\.[a-z]+$/i', $path)) {
    $html_path = __DIR__ . $path . '.html';
}

if (file_exists($html_path)) {
    header("Content-Type: text/html");
    readfile($html_path);
    exit;
} else {
    // Fallback to index.html for SPA
    header("Content-Type: text/html");
    readfile(__DIR__ . '/index.html');
    exit;
}
