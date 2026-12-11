<?php
/**
 * Windalls CMS Server Persistence Endpoint (Ready for GoDaddy / cPanel PHP Hosting)
 * Stores & loads live website content from ../data/site-data.json
 */
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate');

$dataDir = __DIR__ . '/../data';
$dataFile = $dataDir . '/site-data.json';

if (!is_dir($dataDir)) {
    mkdir($dataDir, 0755, true);
}

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET') {
    if (file_exists($dataFile)) {
        echo file_get_contents($dataFile);
    } else {
        echo json_encode(['status' => 'empty']);
    }
    exit;
}

if ($method === 'POST') {
    $raw = file_get_contents('php://input');
    $decoded = json_decode($raw, true);
    if (!$decoded || !isset($decoded['brand']) || !isset($decoded['home'])) {
        http_response_code(400);
        echo json_encode(['ok' => false, 'error' => 'Invalid CMS payload']);
        exit;
    }
    file_put_contents($dataFile, json_encode($decoded, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES));
    echo json_encode(['ok' => true]);
    exit;
}

http_response_code(405);
echo json_encode(['ok' => false, 'error' => 'Method not allowed']);
