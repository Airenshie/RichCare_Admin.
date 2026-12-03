const QUEUE_KEY = "richcareQueues";
const APPOINTMENT_KEY = "richcareAppointments";

const ADMIN_USER = "admin";
const ADMIN_PASS = "richcare1214";

document.addEventListener("DOMContentLoaded", function() {

    const loginForm = document.getElementById("loginForm");
    const loginPage = document.getElementById("loginPage");
    const dashboardPage = document.getElementById("dashboardPage");
    const loginError = document.getElementById("loginError");

    if (!loginForm || !loginPage || !dashboardPage) {
        alert("Admin HTML error: Please check your login and dashboard IDs.");
        return;
    }

    loginForm.addEventListener("submit", function(e) {
        e.preventDefault();

        const username = document.getElementById("username").value.trim();
        const password = document.getElementById("password").value;

        if (username === ADMIN_USER && password === ADMIN_PASS) {
            loginPage.style.display = "none";
            dashboardPage.style.display = "flex";
            loginError.textContent = "";
            loadDashboard();
        } else {
            loginError.textContent = "Incorrect username or password.";
        }
    });

});

function getData(key) {
    try {
        return JSON.parse(localStorage.getItem(key)) || [];
    } catch {
        return [];
    }
}

function safe(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function loadDashboard() {
    const patients = getData(QUEUE_KEY);
    const appointments = getData(APPOINTMENT_KEY);

    document.getElementById("totalPatients").textContent = patients.length;
    document.getElementById("totalAppointments").textContent = appointments.length;

    document.getElementById("waitingPatients").textContent =
        patients.filter(p => p.status === "Waiting").length;

    loadPatients(patients);
    loadAppointments(appointments);
}

function loadPatients(patients) {
    const table = document.getElementById("patientTable");

    if (!table) return;

    if (patients.length === 0) {
        table.innerHTML = '<tr><td colspan="6">No patient records found.</td></tr>';
        return;
    }

    table.innerHTML = patients.map((p, index) => `
        <tr>
            <td>${safe(p.queueNumber)}</td>
            <td>${safe(p.name)}</td>
            <td>${safe(p.schoolId)}</td>
            <td>${safe(p.contact)}</td>
            <td>${safe(p.service)}</td>
            <td>
                <select onchange="updatePatient(${index}, this.value)">
                    ${["Waiting", "Serving", "Completed", "Cancelled"].map(status => `
                        <option value="${status}" ${p.status === status ? "selected" : ""}>
                            ${status}
                        </option>
                    `).join("")}
                </select>
            </td>
        </tr>
    `).join("");
}

function updatePatient(index, status) {
    const patients = getData(QUEUE_KEY);
    if (!patients[index]) return;

    patients[index].status = status;
    localStorage.setItem(QUEUE_KEY, JSON.stringify(patients));
    loadDashboard();
}

function loadAppointments(appointments) {
    const table = document.getElementById("appointmentTable");

    if (!table) return;

    if (appointments.length === 0) {
        table.innerHTML = '<tr><td colspan="6">No appointment records found.</td></tr>';
        return;
    }

    table.innerHTML = appointments.map((a, index) => `
        <tr>
            <td>${safe(a.name)}</td>
            <td>${safe(a.schoolId)}</td>
            <td>${safe(a.contact)}</td>
            <td>${safe(a.date)}</td>
            <td>${safe(a.time)}</td>
            <td>
                <select onchange="updateAppointment(${index}, this.value)">
                    ${["Pending", "Approved", "Completed", "Cancelled"].map(status => `
                        <option value="${status}" ${a.status === status ? "selected" : ""}>
                            ${status}
                        </option>
                    `).join("")}
                </select>
            </td>
        </tr>
    `).join("");
}

function updateAppointment(index, status) {
    const appointments = getData(APPOINTMENT_KEY);
    if (!appointments[index]) return;

    appointments[index].status = status;
    localStorage.setItem(APPOINTMENT_KEY, JSON.stringify(appointments));
    loadDashboard();
}

function logout() {
    document.getElementById("dashboardPage").style.display = "none";
    document.getElementById("loginPage").style.display = "flex";
    document.getElementById("loginForm").reset();
    document.getElementById("loginError").textContent = "";
}
