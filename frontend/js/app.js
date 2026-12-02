// ==========================================
// SOC ALERT TRIAGE BOARD
// Frontend API Integration
// ==========================================


// API endpoints
const API_BASE = "/api";


// HTML elements
const totalAlertsElement = document.getElementById("total-alerts");
const criticalAlertsElement = document.getElementById("critical-alerts");
const highAlertsElement = document.getElementById("high-alerts");

const systemStatusElement = document.getElementById("system-status");
const alertsTableBody = document.getElementById("alerts-table-body");

const alertForm = document.getElementById("alert-form");
const formMessage = document.getElementById("form-message");

const refreshButton = document.getElementById("refresh-alerts");


// ==========================================
// 1. Check Backend Connectivity
// ==========================================

async function checkBackend() {

    try {

        const response = await fetch("/ready");

        if (!response.ok) {
            throw new Error("Backend or database unavailable");
        }

        const data = await response.json();

        systemStatusElement.textContent =
            `System: ${data.status}`;

        systemStatusElement.className = "status-online";

    } catch (error) {

        systemStatusElement.textContent =
            "System: Offline";

        systemStatusElement.className = "status-offline";

        console.error("Backend health check failed:", error);
    }
}


// ==========================================
// 2. Load Dashboard Statistics
// ==========================================

async function loadStats() {

    try {

        const response = await fetch(`${API_BASE}/stats`);

        if (!response.ok) {
            throw new Error("Unable to retrieve statistics");
        }

        const stats = await response.json();

        totalAlertsElement.textContent = stats.total;
        criticalAlertsElement.textContent = stats.critical;
        highAlertsElement.textContent = stats.high;

    } catch (error) {

        console.error("Statistics error:", error);
    }
}


// ==========================================
// 3. Retrieve and Display Alerts
// ==========================================

async function loadAlerts() {

    try {

        const response = await fetch(`${API_BASE}/alerts`);

        if (!response.ok) {
            throw new Error("Unable to retrieve alerts");
        }

        const alerts = await response.json();

        alertsTableBody.replaceChildren();

        if (alerts.length === 0) {

            const row = document.createElement("tr");
            const cell = document.createElement("td");

            cell.colSpan = 7;
            cell.textContent = "No security alerts found.";

            row.appendChild(cell);
            alertsTableBody.appendChild(row);

            return;
        }

        alerts.forEach(alert => {

            const row = document.createElement("tr");

            // Alert ID
            const idCell = document.createElement("td");
            idCell.textContent = alert.id;

            // Alert Title
            const titleCell = document.createElement("td");
            titleCell.textContent = alert.title;

            // Severity
            const severityCell = document.createElement("td");
            severityCell.textContent = alert.severity;
            severityCell.className = `severity-${alert.severity}`;

            // Source
            const sourceCell = document.createElement("td");
            sourceCell.textContent = alert.source || "Unknown";

            // Status
            const statusCell = document.createElement("td");

            const statusSelect = document.createElement("select");

            ["new", "investigating", "closed"].forEach(status => {

                const option = document.createElement("option");

                option.value = status;
                option.textContent = status;

                if (status === alert.status) {
                    option.selected = true;
                }

                statusSelect.appendChild(option);
            });

            statusSelect.addEventListener("change", () => {
                updateAlertStatus(alert.id, statusSelect.value);
            });

            statusCell.appendChild(statusSelect);

            // Creation Date
            const dateCell = document.createElement("td");

            dateCell.textContent = new Date(alert.created_at)
                .toLocaleString();

            // Actions
            const actionsCell = document.createElement("td");

            const deleteButton = document.createElement("button");

            deleteButton.textContent = "Delete";
            deleteButton.className = "delete-button";

            deleteButton.addEventListener("click", () => {
                deleteAlert(alert.id);
            });

            actionsCell.appendChild(deleteButton);

            // Add cells to row
            row.append(
                idCell,
                titleCell,
                severityCell,
                sourceCell,
                statusCell,
                dateCell,
                actionsCell
            );

            alertsTableBody.appendChild(row);

        });

    } catch (error) {

        console.error("Alert loading error:", error);

        alertsTableBody.replaceChildren();

        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 7;
        cell.textContent = "Unable to load security alerts.";

        row.appendChild(cell);
        alertsTableBody.appendChild(row);
    }
}


// ==========================================
// 4. Create New Alert
// ==========================================

alertForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    const submitButton = document.getElementById("submit-alert");

    const alertData = {

        user_id: 1,

        title: document.getElementById("title").value.trim(),

        description: document.getElementById("description").value.trim(),

        severity: document.getElementById("severity").value,

        source: document.getElementById("source").value.trim()

    };

    try {

        submitButton.disabled = true;
        formMessage.textContent = "Creating alert...";

        const response = await fetch(`${API_BASE}/alerts`, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(alertData)

        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Alert creation failed");
        }

        formMessage.textContent =
            `Alert #${result.id} created successfully!`;

        formMessage.className = "success-message";

        alertForm.reset();

        await refreshDashboard();

    } catch (error) {

        formMessage.textContent = error.message;
        formMessage.className = "error-message";

        console.error("Alert creation error:", error);

    } finally {

        submitButton.disabled = false;
    }

});


// ==========================================
// 5. Update Alert Status
// ==========================================

async function updateAlertStatus(alertId, newStatus) {

    try {

        const response = await fetch(`${API_BASE}/alerts/${alertId}`, {

            method: "PATCH",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                status: newStatus
            })

        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Status update failed");
        }

        await refreshDashboard();

    } catch (error) {

        alert(error.message);

        console.error("Status update error:", error);

        await loadAlerts();
    }
}


// ==========================================
// 6. Delete Alert
// ==========================================

async function deleteAlert(alertId) {

    const confirmed = confirm(
        `Are you sure you want to delete alert #${alertId}?`
    );

    if (!confirmed) {
        return;
    }

    try {

        const response = await fetch(`${API_BASE}/alerts/${alertId}`, {

            method: "DELETE"

        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Alert deletion failed");
        }

        await refreshDashboard();

    } catch (error) {

        alert(error.message);

        console.error("Alert deletion error:", error);
    }
}


// ==========================================
// 7. Refresh Dashboard
// ==========================================

async function refreshDashboard() {

    await Promise.all([
        loadStats(),
        loadAlerts(),
        checkBackend()
    ]);
}


// Refresh button
refreshButton.addEventListener("click", refreshDashboard);


// ==========================================
// 8. Initialize Application
// ==========================================

refreshDashboard();
