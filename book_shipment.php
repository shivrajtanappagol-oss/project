<?php
// book_shipment.php
require 'db.php';
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);

    $customer_name = trim($data['customer_name'] ?? '');
    $phone_number = trim($data['phone_number'] ?? '');
    $email = trim($data['email'] ?? '');
    $pickup_location = trim($data['pickup_location'] ?? '');
    $delivery_location = trim($data['delivery_location'] ?? '');
    $goods_type = trim($data['goods_type'] ?? '');
    $weight_kg = !empty($data['weight_kg']) ? (float)$data['weight_kg'] : 0.0;
    $transport_type = trim($data['transport_type'] ?? '');
    $delivery_date = trim($data['delivery_date'] ?? '');

    // Generate unique Tracking ID
    $tracking_id = 'TRK' . mt_rand(100000, 999999);

    try {
        $stmt = $pdo->prepare("
            INSERT INTO shipments 
            (tracking_id, customer_name, phone_number, email, pickup_location, delivery_location, goods_type, weight_kg, transport_type, delivery_date) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ");
        $stmt->execute([
            $tracking_id, $customer_name, $phone_number, $email, $pickup_location, $delivery_location, 
            $goods_type, $weight_kg, $transport_type, $delivery_date
        ]);

        echo json_encode(['success' => true, 'tracking_id' => $tracking_id, 'message' => 'Shipment booked successfully!']);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Database error: ' . $e->getMessage()]);
    }
} else {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
}
