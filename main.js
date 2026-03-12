// main.js

document.addEventListener('DOMContentLoaded', () => {
    // Booking Form Submission
    const bookingForm = document.getElementById('bookingForm');
    if (bookingForm) {
        bookingForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const btn = bookingForm.querySelector('button[type="submit"]');
            const originalText = btn.innerHTML;
            btn.innerHTML = 'Processing...';
            btn.disabled = true;

            const formData = new FormData(bookingForm);
            const data = Object.fromEntries(formData.entries());

            try {
                const response = await fetch('backend/book_shipment.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(data)
                });

                const text = await response.text();
                let result;
                try {
                    result = JSON.parse(text);
                } catch (e) {
                    console.error('Server returned non-JSON:', text);
                    const notification = document.getElementById('formNotification');
                    notification.className = 'notification error';
                    notification.innerHTML = `Server Error: ${text.substring(0, 150)}... <br>Please check console for details.`;
                    return;
                }

                const notification = document.getElementById('formNotification');

                if (result.success) {
                    notification.className = 'notification success';
                    notification.innerHTML = `Success! Your shipment is booked. <strong>Tracking ID: ${result.tracking_id}</strong>`;
                    bookingForm.reset();
                } else {
                    notification.className = 'notification error';
                    notification.innerHTML = result.message || 'An error occurred.';
                }
            } catch (error) {
                console.error(error);
                const notification = document.getElementById('formNotification');
                notification.className = 'notification error';
                notification.innerHTML = 'Network error occurred. Please try again later.';
            } finally {
                btn.innerHTML = originalText;
                btn.disabled = false;
            }
        });
    }

    // Tracking Form Submission
    const trackingForm = document.getElementById('trackingForm');
    if (trackingForm) {
        trackingForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const trackingIdInput = document.getElementById('tracking_id').value.trim();
            const btn = trackingForm.querySelector('button[type="submit"]');
            btn.innerHTML = 'Tracking...';
            btn.disabled = true;

            try {
                const response = await fetch(`backend/track_shipment.php?tracking_id=${encodeURIComponent(trackingIdInput)}`);
                const result = await response.json();

                const resultContainer = document.getElementById('trackingResult');
                const notification = document.getElementById('trackNotification');

                if (result.success) {
                    const s = result.shipment;
                    notification.className = 'notification'; // hide notification
                    resultContainer.style.display = 'block';

                    document.getElementById('res_tracking_id').innerText = s.tracking_id;
                    document.getElementById('res_customer').innerText = s.customer_name;
                    document.getElementById('res_route').innerText = `${s.pickup_location} → ${s.delivery_location}`;
                    document.getElementById('res_status_badge').className = `badge badge-${getStatusColor(s.status)}`;
                    document.getElementById('res_status_badge').innerText = s.status;

                    updateTimeline(s.status);
                } else {
                    resultContainer.style.display = 'none';
                    notification.className = 'notification error';
                    notification.innerHTML = result.message || 'Tracking ID not found.';
                }
            } catch (error) {
                console.error(error);
            } finally {
                btn.innerHTML = 'Track Shipment';
                btn.disabled = false;
            }
        });
    }

    // Admin Dashboard Initialization
    const adminDashboard = document.getElementById('adminDashboard');
    if (adminDashboard) {
        loadAdminShipments();
    }

    // Fleet Initialization
    const fleetContainer = document.getElementById('fleetTbody');
    if (fleetContainer) {
        loadFleet();
    }
});

function getStatusColor(status) {
    if (status === 'Delivered') return 'success';
    if (status === 'In Transit' || status === 'Out for Delivery') return 'info';
    return 'warning'; // Order Received, Processing
}

function updateTimeline(currentStatus) {
    const statuses = ['Order Received', 'Processing', 'In Transit', 'Out for Delivery', 'Delivered'];
    const currentIndex = statuses.indexOf(currentStatus);

    document.querySelectorAll('.timeline-item').forEach((item, index) => {
        if (index <= currentIndex) {
            item.classList.add('completed');
        } else {
            item.classList.remove('completed');
        }
    });
}

async function loadAdminShipments() {
    try {
        const response = await fetch('backend/admin_api.php?action=get_shipments');
        const result = await response.json();

        if (result.success) {
            const tbody = document.getElementById('adminShipmentsTbody');
            tbody.innerHTML = '';

            result.shipments.forEach(s => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td><strong>${s.tracking_id}</strong></td>
                    <td>${s.customer_name}</td>
                    <td>${s.pickup_location} → ${s.delivery_location}</td>
                    <td>
                        <select class="form-control" style="padding: 0.5rem; width: auto;" onchange="updateShipmentStatus(${s.id}, this.value)">
                            <option value="Order Received" ${s.status === 'Order Received' ? 'selected' : ''}>Order Received</option>
                            <option value="Processing" ${s.status === 'Processing' ? 'selected' : ''}>Processing</option>
                            <option value="In Transit" ${s.status === 'In Transit' ? 'selected' : ''}>In Transit</option>
                            <option value="Out for Delivery" ${s.status === 'Out for Delivery' ? 'selected' : ''}>Out for Delivery</option>
                            <option value="Delivered" ${s.status === 'Delivered' ? 'selected' : ''}>Delivered</option>
                        </select>
                    </td>
                    <td>
                        <button class="btn btn-secondary" style="padding: 0.25rem 0.5rem;" onclick="deleteShipment(${s.id})">Delete</button>
                    </td>
                `;
                tbody.appendChild(tr);
            });
        }
    } catch (e) { console.error('Error loading shipments', e); }
}

async function updateShipmentStatus(id, newStatus) {
    try {
        await fetch('backend/admin_api.php?action=update_status', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id, status: newStatus })
        });
        alert('Status updated successfully');
    } catch (e) {
        console.error(e);
    }
}

async function deleteShipment(id) {
    if (!confirm('Are you sure you want to delete this shipment?')) return;
    try {
        await fetch('backend/admin_api.php?action=delete_shipment', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id })
        });
        loadAdminShipments();
    } catch (e) {
        console.error(e);
    }
}

async function loadFleet() {
    try {
        const response = await fetch('backend/admin_api.php?action=get_fleet');
        const result = await response.json();
        const tbody = document.getElementById('fleetTbody');
        if (result.success && tbody) {
            tbody.innerHTML = '';
            result.fleet.forEach(f => {
                const statusColor = f.status === 'Available' ? 'success' : 'warning';
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${f.vehicle_name}</td>
                    <td>${f.capacity}</td>
                    <td>${f.vehicle_type}</td>
                    <td><span class="badge badge-${statusColor}">${f.status}</span></td>
                `;
                tbody.appendChild(tr);
            });
        }
    } catch (e) { console.error(e); }
}
