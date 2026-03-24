<?php
// donerhaus-nuernberg.de/wallet.php
header('Access-Control-Allow-Origin: *');

$code = isset($_GET['code']) ? trim($_GET['code']) : '';
$name = isset($_GET['name']) ? trim($_GET['name']) : 'Elite Guest';

if (empty($code)) {
    http_response_code(400);
    echo json_encode(['error' => 'Code is required']);
    exit;
}

$apiKey = 'ww_live_8cc3154923a47f70d1d48d043d7565d0';
$url = 'https://api.walletwallet.dev/api/pkpass';

$data = array(
    'barcodeValue' => $code,
    'barcodeFormat' => 'QR',
    'title' => 'Dönerhaus Nürnberg',
    'label' => 'Member ID: ' . $code,
    'value' => $name . ' - ' . $code,
    'colorPreset' => 'dark'
);

// PHP cURL alternative as it's more robust on shared hosting
$ch = curl_init($url);
curl_setopt_array($ch, [
    CURLOPT_POST => true,
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_HTTPHEADER => [
        'Content-Type: application/json',
        'Authorization: Bearer ' . $apiKey
    ],
    CURLOPT_POSTFIELDS => json_encode($data)
]);

$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

if ($httpCode !== 200 || $response === false) {
    http_response_code(500);
    echo "<h1>❌ Wallet Wallet API Error</h1>";
    echo "<p>Status Code: " . $httpCode . "</p>";
    echo "<pre>" . htmlspecialchars($response) . "</pre>";
    exit;
}

// Send correct headers for iOS detection
header('Content-Type: application/vnd.apple.pkpass');
header('Content-Disposition: attachment; filename="donerhaus-'.$code.'.pkpass"');
header('Content-Length: ' . strlen($response));

echo $response;
exit;
?>
