
const API_URL = "/api/applications";

let allApplications = [];
let editingId = null;
let statusChart = null;
let monthlyChart = null;

const modal = document.getElementById("applicationModal");
const addButton = document.getElementById("addApplicationBtn");
const closeButton = document.getElementById("closeModalBtn");
const cancelButton = document.getElementById("cancelBtn");
const applicationForm = document.getElementById("applicationForm");
const applicationsTable = document.getElementById("applicationsTable");

// NAVIGATION

const navLinks = document.querySelectorAll(".sidebar nav a");
const pageSections = document.querySelectorAll(".page-section");
const pageTitle = document.querySelector(".topbar h1");
const pageDescription = document.querySelector(".topbar p");

function showPage(pageName) {

    // Hide all sections and show only the selected section
    pageSections.forEach(section => {
        section.classList.toggle(
            "active-page",
            section.dataset.page === pageName
        );
    });

    // Update active sidebar link
    navLinks.forEach(link => {
        link.classList.toggle(
            "active",
            link.dataset.page === pageName
        );
    });

    // Update heading
    if (pageName === "dashboard") {
        pageTitle.textContent = "Dashboard";
        pageDescription.textContent = "Track your job search journey.";
    }

    else if (pageName === "applications") {
        pageTitle.textContent = "My Applications";
        pageDescription.textContent =
            "Manage and track all your applications.";

        applyFilters();
    }

    else if (pageName === "analytics") {
        pageTitle.textContent = "Analytics";
        pageDescription.textContent =
            "Understand your job search progress.";

        // Resize charts after their section becomes visible
        requestAnimationFrame(() => {
            if (statusChart) statusChart.resize();
            if (monthlyChart) monthlyChart.resize();
        });
    }

    // Keep the Add Application button available
    addButton.style.display = "block";

    // Start the new page at the top
    window.scrollTo({
        top: 0,
        behavior: "instant"
    });
}

// Handle sidebar navigation
navLinks.forEach(link => {
    link.addEventListener("click", function(event) {
        event.preventDefault();

        const pageName = this.dataset.page;

        if (pageName) {
            showPage(pageName);
        }
    });
});

// LOAD APPLICATIONS

async function loadApplications() {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Failed to fetch applications");
        }

        allApplications = await response.json();

        applyFilters();
        updateStatistics(allApplications);
        updateCharts(allApplications);

    } catch (error) {
        console.error("Error loading applications:", error);
    }
}

// DISPLAY APPLICATIONS

function displayApplications(applications) {
    applicationsTable.innerHTML = "";

    if (applications.length === 0) {
        applicationsTable.innerHTML = `
            <tr>
                <td colspan="7" style="text-align:center; padding:30px;">
                    No applications found.
                </td>
            </tr>
        `;
        return;
    }

    applications.forEach(application => {
        const row = document.createElement("tr");

        const values = [
            application.companyName,
            application.jobRole,
            application.location,
            application.jobType,
            application.status,
            application.applicationDate
        ];

        values.forEach((value, index) => {
            const cell = document.createElement("td");
            cell.textContent = value || "-";

            if (index === 4) {
                const badge = document.createElement("span");
                badge.classList.add("status-badge");

                const statusClass = (value || "applied").toLowerCase();
                badge.classList.add(statusClass);
                badge.textContent = value || "-";

                cell.appendChild(badge);
            }

            row.appendChild(cell);
        });

        const actionCell = document.createElement("td");

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.classList.add("edit-btn");
        editButton.dataset.id = application.id;

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.classList.add("delete-btn");
        deleteButton.dataset.id = application.id;

        actionCell.appendChild(editButton);
        actionCell.appendChild(deleteButton);

        row.appendChild(actionCell);
        applicationsTable.appendChild(row);
    });
}

// DASHBOARD STATISTICS

function updateStatistics(applications) {
    document.getElementById("totalCount").textContent =
        applications.length;

    document.getElementById("interviewCount").textContent =
        applications.filter(app =>
            app.status?.toLowerCase() === "interview"
        ).length;

    document.getElementById("selectedCount").textContent =
        applications.filter(app =>
            app.status?.toLowerCase() === "selected"
        ).length;

    document.getElementById("rejectedCount").textContent =
        applications.filter(app =>
            app.status?.toLowerCase() === "rejected"
        ).length;
}

// SEARCH AND FILTER

function applyFilters() {
    const searchText = document
        .getElementById("searchInput")
        .value.toLowerCase();

    const selectedStatus = document
        .getElementById("statusFilter")
        .value;

    const filteredApplications = allApplications.filter(app => {
        const companyName = (app.companyName || "").toLowerCase();
        const jobRole = (app.jobRole || "").toLowerCase();

        const matchesSearch =
            companyName.includes(searchText) ||
            jobRole.includes(searchText);

        const matchesStatus =
            selectedStatus === "All" ||
            app.status?.toLowerCase() === selectedStatus.toLowerCase();

        return matchesSearch && matchesStatus;
    });

    displayApplications(filteredApplications);
}

document.getElementById("searchInput")
    .addEventListener("input", applyFilters);

document.getElementById("statusFilter")
    .addEventListener("change", applyFilters);

// MODAL

function setDefaultDate() {
    const today = new Date();

    const localDate =
        `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

    document.getElementById("applicationDate").value = localDate;
}

function closeModal() {
    modal.hidden = true;
    applicationForm.reset();
    editingId = null;

    document.querySelector(".modal-header h2").textContent =
        "Add New Application";

    applicationForm.querySelector('button[type="submit"]').textContent =
        "Save Application";
}

addButton.addEventListener("click", function() {
    closeModal();
    setDefaultDate();
    modal.hidden = false;
});

closeButton.addEventListener("click", closeModal);
cancelButton.addEventListener("click", closeModal);

// ADD AND UPDATE APPLICATION

applicationForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const application = {
        companyName: document.getElementById("companyName").value.trim(),
        jobRole: document.getElementById("jobRole").value.trim(),
        location: document.getElementById("location").value.trim(),
        jobType: document.getElementById("jobType").value,
        status: document.getElementById("status").value,
        applicationDate: document.getElementById("applicationDate").value
    };

    try {
        const isEditing = editingId !== null;

        const response = await fetch(
            isEditing ? `${API_URL}/${editingId}` : API_URL,
            {
                method: isEditing ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(application)
            }
        );

        if (!response.ok) {
            throw new Error("Could not save application");
        }

        alert(
            isEditing
                ? "Application updated successfully!"
                : "Application saved successfully!"
        );

        closeModal();
        await loadApplications();

    } catch (error) {
        console.error("Error:", error);
        alert("Unable to save application. Please check the backend.");
    }
});

// EDIT AND DELETE APPLICATION

applicationsTable.addEventListener("click", async function(event) {
    const id = event.target.dataset.id;

    if (event.target.classList.contains("edit-btn")) {
        const application = allApplications.find(
            app => String(app.id) === String(id)
        );

        if (!application) return;

        editingId = application.id;

        document.getElementById("companyName").value =
            application.companyName;

        document.getElementById("jobRole").value =
            application.jobRole;

        document.getElementById("location").value =
            application.location;

        document.getElementById("jobType").value =
            application.jobType;

        document.getElementById("status").value =
            application.status;

        document.getElementById("applicationDate").value =
            application.applicationDate;

        document.querySelector(".modal-header h2").textContent =
            "Edit Application";

        applicationForm.querySelector('button[type="submit"]').textContent =
            "Update Application";

        modal.hidden = false;
    }

    if (event.target.classList.contains("delete-btn")) {
        if (!confirm("Are you sure you want to delete this application?")) {
            return;
        }

        try {
            const response = await fetch(`${API_URL}/${id}`, {
                method: "DELETE"
            });

            if (!response.ok) {
                throw new Error("Failed to delete application");
            }

            alert("Application deleted successfully!");
            await loadApplications();

        } catch (error) {
            console.error(error);
            alert("Unable to delete application.");
        }
    }
});

// ANALYTICS CHARTS

function updateCharts(applications) {
    const statuses = ["Applied", "Interview", "Selected", "Rejected"];

    const statusCounts = statuses.map(status =>
        applications.filter(app =>
            (app.status || "").toLowerCase() === status.toLowerCase()
        ).length
    );

    if (statusChart) {
        statusChart.destroy();
    }

    statusChart = new Chart(
        document.getElementById("statusChart"),
        {
            type: "doughnut",
            data: {
                labels: statuses,
                datasets: [{
                    data: statusCounts,
                    backgroundColor: [
                        "#7189e8",
                        "#f5bd55",
                        "#4caf80",
                        "#ed7777"
                    ],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: false,
                maintainAspectRatio: true,
                aspectRatio: 1,
                plugins: {
                    legend: {
                        position: "bottom"
                    }
                }
            }
        }
    );

    const monthlyCounts = Array(12).fill(0);

    applications.forEach(app => {
        if (app.applicationDate) {
            const month = new Date(
                app.applicationDate + "T00:00:00"
            ).getMonth();

            monthlyCounts[month]++;
        }
    });

    if (monthlyChart) {
        monthlyChart.destroy();
    }

    monthlyChart = new Chart(
        document.getElementById("monthlyChart"),
        {
            type: "bar",
            data: {
                labels: [
                    "Jan", "Feb", "Mar", "Apr",
                    "May", "Jun", "Jul", "Aug",
                    "Sep", "Oct", "Nov", "Dec"
                ],
                datasets: [{
                    label: "Applications",
                    data: monthlyCounts,
                    backgroundColor: "#8170d8",
                    borderRadius: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            precision: 0
                        }
                    }
                }
            }
        }
    );
}

// INITIAL PAGE

showPage("dashboard");
loadApplications();
