<?php
// donerhaus-nuernberg.de/db.php
// A simple flat-file JSON database for Hetzner to bypass Supabase needs
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

// Ensure the db folder exists and is writable
$db_file = __DIR__ . '/db.json';

if (!file_exists($db_file)) {
    // Initial empty state
    $initial_state = [
        'Customer' => [],
        'Broadcast' => [],
        'AuditLog' => []
    ];
    file_put_contents($db_file, json_encode($initial_state));
}

// Function to safely read DB
function readDB() {
    global $db_file;
    // Wait for file lock to prevent corruption
    $fp = fopen($db_file, 'r');
    if (flock($fp, LOCK_SH)) {
        $size = filesize($db_file);
        $data = $size > 0 ? fread($fp, $size) : '{}';
        flock($fp, LOCK_UN);
        fclose($fp);
        return json_decode($data, true);
    }
    return null;
}

// Function to safely write DB
function writeDB($data) {
    global $db_file;
    $fp = fopen($db_file, 'c');
    if (flock($fp, LOCK_EX)) {
        ftruncate($fp, 0);
        fwrite($fp, json_encode($data, JSON_PRETTY_PRINT));
        fflush($fp);
        flock($fp, LOCK_UN);
        fclose($fp);
        return true;
    }
    return false;
}

$action = isset($_GET['action']) ? $_GET['action'] : '';

// Handle reading the entire DB state
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    if ($action === 'read') {
        $db = readDB();
        echo json_encode(['success' => true, 'data' => $db]);
        exit;
    }
}

// Handle writing/merging the DB state
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $inputJSON = file_get_contents('php://input');
    $input = json_decode($inputJSON, true);

    if ($action === 'write') {
        if (!is_array($input)) {
            http_response_code(400);
            echo json_encode(['error' => 'Invalid data format']);
            exit;
        }
        
        $success = writeDB($input);
        if ($success) {
            echo json_encode(['success' => true]);
        } else {
            http_response_code(500);
            echo json_encode(['error' => 'Failed to lock and write DB file']);
        }
        exit;
    }
}

http_response_code(400);
echo json_encode(['error' => 'Invalid action']);
?>
