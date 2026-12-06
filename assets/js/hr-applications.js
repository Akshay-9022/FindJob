
/* =========================================
   FINDJOB - HR APPLICATION MANAGEMENT
   File: assets/js/hr-applications.js
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    // 1. HR Login Check
    if (typeof checkUserRole === "function") {
        if (!checkUserRole("hr")) return;
    }

    const currentUser = typeof getCurrentUser === "function"
        ? getCurrentUser()
        : null;

    if (!currentUser) {
        window.location.href = "../login.html";
        return;
    }

    const hrId = String(currentUser.id || currentUser.email || "")
        .trim()
        .toLowerCase();

    // 2. HTML Elements
    const list = document.getElementById("hrApplicationsList");
    const emptyState = document.getElementById("applicationsEmptyState");
    const message = document.getElementById("applicationsMessage");

    const searchInput = document.getElementById("applicationSearch");
    const jobFilter = document.getElementById("applicationJobFilter");
    const statusFilter = document.getElementById("applicationStatusFilter");

    const hrName = document.getElementById("applicationsHRName");
    const logoutBtn = document.getElementById("applicationsLogout");
    const year = document.getElementById("applicationsYear");

    let jobs = [];
    let applications = [];

    // 3. Header
    if (hrName) {
        hrName.textContent = currentUser.name || "HR";
    }

    if (year) {
        year.textContent = new Date().getFullYear();
    }

    // 4. Logout
    if (logoutBtn) {
        logoutBtn.addEventListener("click", function () {
            if (typeof logoutUser === "function") {
                logoutUser();
            } else {
                localStorage.removeItem("findjob_currentUser");
                sessionStorage.removeItem("findjob_currentUser");
                window.location.href = "../login.html";
            }
        });
    }

    // 5. Storage Helpers
    function getStorage(key) {
        try {
            const data = JSON.parse(localStorage.getItem(key) || "[]");
            return Array.isArray(data) ? data : [];
        } catch (error) {
            console.error("Storage Error:", error);
            return [];
        }
    }

    function saveApplications() {
        localStorage.setItem(
            "findjob_applications",
            JSON.stringify(applications)
        );
    }

    // 6. Load Data
    function loadData() {
        jobs = getStorage("findjob_jobs");
        applications = getStorage("findjob_applications");
    }

    // 7. HR Jobs
    function getMyJobs() {
        return jobs.filter(function (job) {
            return String(job.hrId || "")
                .trim()
                .toLowerCase() === hrId;
        });
    }

    // 8. HR Applications
    function getMyApplications() {

        const myJobIds = getMyJobs().map(function (job) {
            return String(job.id);
        });

        return applications.filter(function (app) {

            const belongsToJob = myJobIds.includes(String(app.jobId));

            const belongsToHR = String(app.hrId || "")
                .trim()
                .toLowerCase() === hrId;

            return belongsToJob || belongsToHR;
        });
    }

    // 9. Safe HTML
    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, function (char) {
            return {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            }[char];
        });
    }

    // 10. Format Date
    function formatDate(value) {

        if (!value) return "Not available";

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return "Not available";
        }

        return date.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    }

    // 11. Message
    function showMessage(text, type = "success") {

        if (!message) return;

        message.textContent = text;
        message.style.display = "block";
        message.style.padding = "12px 15px";
        message.style.borderRadius = "8px";
        message.style.marginBottom = "15px";

        if (type === "error") {
            message.style.background = "#fee2e2";
            message.style.color = "#b91c1c";
        } else {
            message.style.background = "#dcfce7";
            message.style.color = "#166534";
        }

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

        setTimeout(function () {
            message.style.display = "none";
        }, 3500);
    }

    // 12. Statistics
    function updateStats(data) {

        const pending = data.filter(app =>
            (app.status || "Pending") === "Pending"
        ).length;

        const shortlisted = data.filter(app =>
            app.status === "Shortlisted"
        ).length;

        const rejected = data.filter(app =>
            app.status === "Rejected"
        ).length;

        const setText = function (id, value) {
            const element = document.getElementById(id);
            if (element) element.textContent = value;
        };

        setText("applicationsTotal", data.length);
        setText("applicationsPending", pending);
        setText("applicationsShortlisted", shortlisted);
        setText("applicationsRejected", rejected);
    }

    // 13. Populate Job Filter
    function populateJobFilter() {

        if (!jobFilter) return;

        const selected = jobFilter.value;

        jobFilter.innerHTML = "";

        const defaultOption = document.createElement("option");
        defaultOption.value = "";
        defaultOption.textContent = "All My Jobs";

        jobFilter.appendChild(defaultOption);

        getMyJobs().forEach(function (job) {

            const option = document.createElement("option");

            option.value = job.id;
            option.textContent = job.title || "Untitled Job";

            jobFilter.appendChild(option);
        });

        const stillExists = Array.from(jobFilter.options)
            .some(option => option.value === selected);

        jobFilter.value = stillExists ? selected : "";
    }

    // 14. Status Class
    function getStatusClass(status) {

        const value = String(status || "Pending")
            .toLowerCase()
            .trim()
            .replace(/\s+/g, "-");

        return "status-" + value;
    }

    // 15. Render Application Card
    function createApplicationCard(app) {

        const status = app.status || "Pending";

        const isFinal = ["Accepted", "Rejected"].includes(status);

        const studentName = app.studentName || "Student";

        const initial = escapeHTML(
            studentName.trim().charAt(0).toUpperCase() || "S"
        );

        const safeStatus = escapeHTML(status);
        const statusClass = escapeHTML(getStatusClass(status));

        const applicationId = escapeHTML(app.id || "");

        const canShortlist = !isFinal && status !== "Shortlisted";
        const canAccept = !isFinal;
        const canReject = !isFinal;

        const card = document.createElement("article");
        card.className = "application-card";

        card.innerHTML = `
            <div class="application-top">

                <div class="student-info">

                    <div class="student-avatar">
                        ${initial}
                    </div>

                    <div>
                        <h3>${escapeHTML(studentName)}</h3>
                        <p>${escapeHTML(app.studentEmail || "Email not available")}</p>
                    </div>

                </div>

                <span class="status-badge ${statusClass}">
                    ${safeStatus}
                </span>

            </div>

            <div class="application-job">

                <h4>${escapeHTML(app.jobTitle || "Job")}</h4>

                <p>${escapeHTML(app.company || "Company")}</p>

            </div>

            <div class="application-meta">

                <span>
                    <i class="fas fa-calendar"></i>
                    Applied: ${escapeHTML(formatDate(app.appliedAt))}
                </span>

                <span>
                    <i class="fas fa-id-card"></i>
                    Application ID: ${applicationId}
                </span>

            </div>

            <div class="application-actions">

                <a class="action-btn view-btn"
                   href="application-details.html?id=${encodeURIComponent(app.id)}">
                    View Details
                </a>

                <button class="action-btn shortlist-btn"
                    data-action="Shortlisted"
                    data-id="${applicationId}"
                    ${canShortlist ? "" : "disabled"}>
                    Shortlist
                </button>

                <button class="action-btn accept-btn"
                    data-action="Accepted"
                    data-id="${applicationId}"
                    ${canAccept ? "" : "disabled"}>
                    Accept
                </button>

                <button class="action-btn reject-btn"
                    data-action="Rejected"
                    data-id="${applicationId}"
                    ${canReject ? "" : "disabled"}>
                    Reject
                </button>

            </div>
        `;

        return card;
    }

    // 16. Render Applications
    function renderApplications() {

        if (!list) return;

        loadData();

        const myApplications = getMyApplications();

        updateStats(myApplications);
        populateJobFilter();

        const keyword = searchInput
            ? searchInput.value.trim().toLowerCase()
            : "";

        const selectedJob = jobFilter ? jobFilter.value : "";
        const selectedStatus = statusFilter ? statusFilter.value : "";

        const filtered = myApplications.filter(function (app) {

            const searchText = [
                app.studentName,
                app.studentEmail,
                app.jobTitle,
                app.company,
                app.id
            ].join(" ").toLowerCase();

            const matchesSearch = searchText.includes(keyword);

            const matchesJob =
                !selectedJob ||
                String(app.jobId) === String(selectedJob);

            const matchesStatus =
                !selectedStatus ||
                (app.status || "Pending") === selectedStatus;

            return matchesSearch && matchesJob && matchesStatus;
        });

        list.innerHTML = "";

        if (filtered.length === 0) {

            if (emptyState) {
                emptyState.style.display = "block";
            }

            const emptyText = emptyState
                ? emptyState.querySelector("p")
                : null;

            if (emptyText) {
                emptyText.textContent = myApplications.length === 0
                    ? "Applications for your job postings will appear here."
                    : "No applications match your search or selected filters.";
            }

            return;
        }

        if (emptyState) {
            emptyState.style.display = "none";
        }

        filtered.forEach(function (app) {
            list.appendChild(createApplicationCard(app));
        });
    }

    // 17. Update Application Status
    function updateApplicationStatus(id, newStatus) {

        loadData();

        const appIndex = applications.findIndex(function (app) {
            return String(app.id) === String(id);
        });

        if (appIndex === -1) {
            showMessage("Application not found.", "error");
            return;
        }

        const app = applications[appIndex];

        const belongsToHR = getMyApplications().some(function (item) {
            return String(item.id) === String(id);
        });

        if (!belongsToHR) {
            showMessage("You cannot update this application.", "error");
            return;
        }

        if (!["Shortlisted", "Accepted", "Rejected"].includes(newStatus)) {
            showMessage("Invalid application status.", "error");
            return;
        }

        if (["Accepted", "Rejected"].includes(app.status)) {
            showMessage(
                "This application already has a final decision.",
                "error"
            );
            return;
        }

        const remarks = {
            Shortlisted: "Congratulations! You have been shortlisted.",
            Accepted: "Congratulations! Your application has been accepted.",
            Rejected: "Thank you for applying. Unfortunately, your application was not selected."
        };

        applications[appIndex] = {
            ...app,
            status: newStatus,
            hrRemarks: remarks[newStatus],
            updatedAt: new Date().toISOString()
        };

        saveApplications();

        const updatedApp = applications[appIndex];

        renderApplications();

        showMessage("Application status updated to " + newStatus + ".");

        // Email draft notification
        if (
            window.FindJobEmail &&
            typeof window.FindJobEmail.applicationStatus === "function"
        ) {
            window.FindJobEmail.applicationStatus(
                updatedApp,
                newStatus,
                remarks[newStatus]
            );
        }
    }

    // 18. Action Buttons
    if (list) {

        list.addEventListener("click", function (event) {

            const button = event.target.closest("button[data-action]");

            if (!button || button.disabled) return;

            const id = button.dataset.id;
            const status = button.dataset.action;

            if (!id) return;

            const confirmation = confirm(
                "Are you sure you want to mark this application as " +
                status + "?"
            );

            if (confirmation) {
                updateApplicationStatus(id, status);
            }
        });
    }

    // 19. Search and Filters
    if (searchInput) {
        searchInput.addEventListener("input", renderApplications);
    }

    if (jobFilter) {
        jobFilter.addEventListener("change", renderApplications);
    }

    if (statusFilter) {
        statusFilter.addEventListener("change", renderApplications);
    }

    // 20. Initial Load
    renderApplications();

});
