<?php
// track_shipment.php
require 'db.php';
header('Content-Type: application/json');

if (isset($_GET['tracking_id'])) {
    $tracking_id = $_GET['tracking_id'];

    try {
        $stmt = $pdo->prepare("SELECT * FROM shipments WHERE tracking_id = ?");
        $stmt->execute([$tracking_id]);
        $shipment = $stmt->fetch(PDO::FETCH_ASSOC);

        if ($shipment) {
            echo json_encode(['success' => true, 'shipment' => $shipment]);
        } else {
            echo json_encode(['success' => false, 'message' => 'Tracking ID not found']);
        }
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Database error: ' . $e->getMessage()]);
    }
} else {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Tracking ID is required']);
}
