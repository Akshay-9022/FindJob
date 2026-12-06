
/* =========================================
   FINDJOB - MY APPLICATIONS
   Fixed filters + HR email contact
   File: assets/js/applications.js
========================================= */

document.addEventListener("DOMContentLoaded", function () {
    if (typeof checkUserRole === "function" && !checkUserRole("student")) return;

    const currentUser = typeof getCurrentUser === "function" ? getCurrentUser() : null;

    if (!currentUser || currentUser.role !== "student") {
        window.location.href = "../login.html";
        return;
    }

    const KEY = {
        applications: "findjob_applications",
        jobs: "findjob_jobs",
        users: "findjob_users"
    };

    const $ = id => document.getElementById(id);

    const studentName = $("applicationsStudentName");
    const logoutBtn = $("applicationsLogout");
    const totalCount = $("totalMyApplications");
    const pendingCount = $("pendingMyApplications");
    const shortlistedCount = $("shortlistedMyApplications");
    const rejectedCount = $("rejectedMyApplications");
    const searchInput = $("applicationSearch");
    const statusFilter = $("applicationStatusFilter");
    const sortFilter = $("applicationSort");
    const resultCount = $("applicationsResultCount");
    const applicationsList = $("myApplicationsList");
    const emptyState = $("noApplicationsFound");
    const currentYear = $("currentYear");

    const normalize = value => String(value || "").trim().toLowerCase();

    function readData(key) {
        try {
            const data = JSON.parse(localStorage.getItem(key) || "[]");
            return Array.isArray(data) ? data : [];
        } catch (error) {
            console.error("FindJob storage read error:", key, error);
            return [];
        }
    }

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]);
    }

    function formatDate(value) {
        if (!value) return "Date not available";
        const date = new Date(value);
        if (Number.isNaN(date.getTime())) return "Date not available";

        return date.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    }

    if (studentName) studentName.textContent = currentUser.name || "Student";
    if (currentYear) currentYear.textContent = new Date().getFullYear();

    if (logoutBtn) {
        logoutBtn.addEventListener("click", function () {
            if (typeof logoutUser === "function") {
                logoutUser();
            } else {
                sessionStorage.removeItem("findjob_currentUser");
                localStorage.removeItem("findjob_currentUser");
                window.location.href = "../login.html";
            }
        });
    }

    // Find applications belonging to the currently logged-in student.
    function getStudentApplications() {
        const email = normalize(currentUser.email);
        const id = normalize(currentUser.id);

        return readData(KEY.applications).filter(app => {
            const appEmail = normalize(app.studentEmail);
            const appId = normalize(app.studentId);

            return (email && appEmail === email) ||
                   (id && appId === id) ||
                   (email && appId === email);
        });
    }

    function getHRDetails(application) {
        const jobs = readData(KEY.jobs);
        const users = readData(KEY.users);

        const job = jobs.find(item =>
            String(item.id) === String(application.jobId)
        );

        const hrIdentifier = normalize(
            application.hrId || (job && job.hrId)
        );

        const hrUser = users.find(user => {
            if (user.role !== "hr") return false;

            return normalize(user.id) === hrIdentifier ||
                   normalize(user.email) === hrIdentifier;
        });

        const email =
            application.hrEmail ||
            (job && job.hrEmail) ||
            (hrUser && hrUser.email) ||
            "";

        const name =
            (hrUser && hrUser.name) ||
            (job && job.hrName) ||
            "HR Team";

        return {
            email: String(email || "").trim(),
            name: name,
            company: application.company || (job && job.company) || "Company"
        };
    }

    function openHREmail(application) {
        const hr = getHRDetails(application);

        if (!hr.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(hr.email)) {
            alert("या Job साठी HR चा email उपलब्ध नाही. HR ने profile मध्ये email तपासावा.");
            return;
        }

        const subject = "Regarding my application - " +
            (application.jobTitle || "Job Application");

        const body =
            "Dear " + hr.name + ",\n\n" +
            "I hope you are doing well.\n\n" +
            "I am writing regarding my application for the position of " +
            (application.jobTitle || "the job") + " at " +
            hr.company + ".\n\n" +
            "Application ID: " + (application.id || "N/A") + "\n" +
            "My Name: " + (currentUser.name || "Student") + "\n" +
            "My Email: " + (currentUser.email || "") + "\n\n" +
            "Could you please share an update regarding my application?\n\n" +
            "Thank you for your time.\n\n" +
            "Regards,\n" + (currentUser.name || "Student");

        const mailto = "mailto:" + encodeURIComponent(hr.email) +
            "?subject=" + encodeURIComponent(subject) +
            "&body=" + encodeURIComponent(body);

        window.location.href = mailto;
    }

    function getStatusClass(status) {
        const key = normalize(status).replace(/\s+/g, "-");

        const classes = {
            pending: "status-pending",
            "under-review": "status-under-review",
            shortlisted: "status-shortlisted",
            selected: "status-selected",
            accepted: "status-selected",
            rejected: "status-rejected",
            withdrawn: "status-withdrawn",
            "interview-scheduled": "status-shortlisted"
        };

        return classes[key] || "status-pending";
    }

    function getStatusIcon(status) {
        const key = normalize(status);

        const icons = {
            pending: "fa-clock",
            "under review": "fa-eye",
            shortlisted: "fa-star",
            selected: "fa-circle-check",
            accepted: "fa-circle-check",
            rejected: "fa-circle-xmark",
            withdrawn: "fa-ban",
            "interview scheduled": "fa-calendar-check"
        };

        return icons[key] || "fa-clock";
    }

    function updateStatistics(applications) {
        if (totalCount) totalCount.textContent = applications.length;

        if (pendingCount) {
            pendingCount.textContent = applications.filter(app =>
                ["pending", "under review", "interview scheduled"].includes(
                    normalize(app.status || "Pending")
                )
            ).length;
        }

        if (shortlistedCount) {
            shortlistedCount.textContent = applications.filter(app =>
                ["shortlisted", "selected", "accepted"].includes(normalize(app.status))
            ).length;
        }

        if (rejectedCount) {
            rejectedCount.textContent = applications.filter(app =>
                normalize(app.status) === "rejected"
            ).length;
        }
    }

    function createApplicationCard(application) {
        const status = application.status || "Pending";
        const company = application.company || "Company";
        const hr = getHRDetails(application);

        const card = document.createElement("article");
        card.className = "my-application-card";

        const main = document.createElement("div");
        main.className = "application-card-main";

        const logo = document.createElement("div");
        logo.className = "application-company-logo";
        logo.textContent = company.trim().charAt(0).toUpperCase() || "C";

        const info = document.createElement("div");
        info.className = "application-card-info";

        const title = document.createElement("h3");
        title.textContent = application.jobTitle || "Untitled Job";

        const companyName = document.createElement("p");
        companyName.className = "application-company-name";
        companyName.textContent = company;

        const meta = document.createElement("div");
        meta.className = "application-card-meta";
        meta.textContent =
            "Applied: " + formatDate(application.appliedAt) +
            "  |  Application ID: " + (application.id || "N/A");

        info.append(title, companyName, meta);
        main.append(logo, info);

        const right = document.createElement("div");
        right.className = "application-card-right";

        const badge = document.createElement("span");
        badge.className = "application-status-badge " + getStatusClass(status);

        const icon = document.createElement("i");
        icon.className = "fa-solid " + getStatusIcon(status);
        badge.append(icon, document.createTextNode(" " + status));

        const view = document.createElement("a");
        view.className = "application-view-btn";
        view.href = application.jobId
            ? "job-details.html?id=" + encodeURIComponent(application.jobId)
            : "jobs.html";
        view.innerHTML = 'View Job <i class="fa-solid fa-arrow-right"></i>';

        right.append(badge, view);

        card.append(main, right);

        // HR contact section
        const contact = document.createElement("div");
        contact.className = "application-hr-contact";

        const hrInfo = document.createElement("span");
        hrInfo.className = "application-hr-email";
        hrInfo.textContent = hr.email
            ? "HR Email: " + hr.email
            : "HR Email: Not available";

        const emailButton = document.createElement("button");
        emailButton.type = "button";
        emailButton.className = "application-email-hr-btn";
        emailButton.innerHTML = '<i class="fa-regular fa-envelope"></i> Email HR';
        emailButton.disabled = !hr.email;

        emailButton.addEventListener("click", () => openHREmail(application));

        contact.append(hrInfo, emailButton);
        card.appendChild(contact);

        return card;
    }

    function getFilteredApplications() {
        let applications = getStudentApplications();

        const keyword = normalize(searchInput && searchInput.value);
        const selectedStatus = normalize(statusFilter && statusFilter.value);
        const selectedSort = sortFilter ? sortFilter.value : "latest";

        if (keyword) {
            applications = applications.filter(app =>
                normalize(app.jobTitle).includes(keyword) ||
                normalize(app.company).includes(keyword)
            );
        }

        // HTML uses value="" for All Applications.
        // Compare status values without case sensitivity.
        if (selectedStatus) {
            applications = applications.filter(app =>
                normalize(app.status || "Pending") === selectedStatus
            );
        }

        applications.sort((a, b) => {
            const dateA = new Date(a.appliedAt || 0).getTime() || 0;
            const dateB = new Date(b.appliedAt || 0).getTime() || 0;
            return selectedSort === "oldest" ? dateA - dateB : dateB - dateA;
        });

        return applications;
    }

    function renderApplications() {
        const allApplications = getStudentApplications();
        const filteredApplications = getFilteredApplications();

        updateStatistics(allApplications);

        if (applicationsList) applicationsList.innerHTML = "";

        if (resultCount) {
            resultCount.textContent =
                "Showing " + filteredApplications.length +
                " of " + allApplications.length + " applications";
        }

        if (!filteredApplications.length) {
            if (emptyState) {
                emptyState.hidden = false;

                const heading = emptyState.querySelector("h3");
                const message = emptyState.querySelector("p");

                if (heading) {
                    heading.textContent = allApplications.length
                        ? "No Matching Applications"
                        : "No Applications Yet";
                }

                if (message) {
                    message.textContent = allApplications.length
                        ? "Try changing your search keyword or application status filter."
                        : "You have not applied for any jobs yet. Explore jobs and apply to start your career journey.";
                }
            }
            return;
        }

        if (emptyState) emptyState.hidden = true;

        filteredApplications.forEach(application => {
            applicationsList.appendChild(createApplicationCard(application));
        });
    }

    if (searchInput) searchInput.addEventListener("input", renderApplications);
    if (statusFilter) statusFilter.addEventListener("change", renderApplications);
    if (sortFilter) sortFilter.addEventListener("change", renderApplications);

    renderApplications();
});
