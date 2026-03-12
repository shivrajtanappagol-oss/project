<?php
// admin_api.php
require 'db.php';
header('Content-Type: application/json');

$action = $_GET['action'] ?? '';

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    if ($action === 'get_shipments') {
        $stmt = $pdo->query("SELECT * FROM shipments ORDER BY created_at DESC");
        echo json_encode(['success' => true, 'shipments' => $stmt->fetchAll(PDO::FETCH_ASSOC)]);
    } elseif ($action === 'get_fleet') {
        $stmt = $pdo->query("SELECT * FROM fleet ORDER BY vehicle_name ASC");
        echo json_encode(['success' => true, 'fleet' => $stmt->fetchAll(PDO::FETCH_ASSOC)]);
    } elseif ($action === 'get_customers') {
        $stmt = $pdo->query("SELECT DISTINCT customer_name, phone_number, email FROM shipments ORDER BY customer_name ASC");
        echo json_encode(['success' => true, 'customers' => $stmt->fetchAll(PDO::FETCH_ASSOC)]);
    } else {
        echo json_encode(['success' => false, 'message' => 'Invalid action']);
    }
} elseif ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    
    if ($action === 'update_status') {
        $id = $data['id'] ?? 0;
        $status = $data['status'] ?? '';

        $stmt = $pdo->prepare("UPDATE shipments SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?");
        if ($stmt->execute([$status, $id])) {
            echo json_encode(['success' => true, 'message' => 'Status updated']);
        } else {
            echo json_encode(['success' => false, 'message' => 'Update failed']);
        }
    } elseif ($action === 'delete_shipment') {
        $id = $data['id'] ?? 0;
        $stmt = $pdo->prepare("DELETE FROM shipments WHERE id = ?");
        if ($stmt->execute([$id])) {
            echo json_encode(['success' => true, 'message' => 'Shipment deleted']);
        } else {
            echo json_encode(['success' => false, 'message' => 'Delete failed']);
        }
    } else {
        echo json_encode(['success' => false, 'message' => 'Invalid action']);
    }
} else {
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
}
