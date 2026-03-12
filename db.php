<?php
// db.php
$host = 'localhost';
$db = 'logistics_db';
$user = 'postgres';
$pass = 'postgres'; // Update this default password later if necessary
$port = '5432';

try {
    $dsn = "pgsql:host=$host;port=$port;dbname=$db;";
    $pdo = new PDO($dsn, $user, $pass, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
} catch (PDOException $e) {
    die(json_encode(['success' => false, 'message' => "Database connection failed! " . $e->getMessage()]));
}
