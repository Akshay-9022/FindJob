
/* =========================================
   FINDJOB - STUDENT DASHBOARD
   Compatible with student/dashboard.html
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    // Check login and role
    if (typeof checkUserRole === "function") {
        if (checkUserRole("student") === false) return;
    }

    const currentUser = typeof getCurrentUser === "function"
        ? getCurrentUser()
        : null;

    if (!currentUser || currentUser.role !== "student") {
        window.location.replace("../login.html");
        return;
    }

    const $ = id => document.getElementById(id);

    // Escape HTML
    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[char]);
    }

    // Read LocalStorage
    function readData(key) {
        try {
            const data = JSON.parse(localStorage.getItem(key) || "[]");
            return Array.isArray(data) ? data : [];
        } catch {
            return [];
        }
    }

    // Student matching
    function belongsToStudent(item) {
        const userEmail = String(currentUser.email || "").toLowerCase();
        const itemEmail = String(item.studentEmail || "").toLowerCase();

        const sameEmail = userEmail && itemEmail === userEmail;

        const sameId = currentUser.id && item.studentId &&
            String(currentUser.id) === String(item.studentId);

        return sameEmail || sameId;
    }

    // Student Name
    function displayStudentName() {
        const name = currentUser.name || "Student";

        ["welcomeStudentName", "topbarStudentName", "sidebarStudentName"]
            .forEach(id => {
                if ($(id)) $(id).textContent = name;
            });
    }

    // Footer year
    if ($("currentYear")) {
        $("currentYear").textContent = new Date().getFullYear();
    }

    // Logout
    function logout() {
        if (typeof logoutUser === "function") {
            logoutUser();
        } else {
            localStorage.removeItem("findjob_currentUser");
            sessionStorage.removeItem("findjob_currentUser");
            window.location.replace("../login.html");
        }
    }

    ["dashboardLogout", "sidebarLogout"].forEach(id => {
        if ($(id)) $(id).addEventListener("click", logout);
    });

    // Get student applications
    function getApplications() {
        return readData("findjob_applications").filter(belongsToStudent);
    }

    // Application statistics
    function updateStatistics() {
        const applications = getApplications();

        const count = status => applications.filter(app =>
            String(app.status || "Pending").toLowerCase() === status
        ).length;

        if ($("totalApplied")) $("totalApplied").textContent = applications.length;

        if ($("pendingApplications")) {
            $("pendingApplications").textContent =
                applications.filter(app =>
                    ["pending", "under review"].includes(
                        String(app.status || "Pending").toLowerCase()
                    )
                ).length;
        }

        if ($("shortlistedApplications")) {
            $("shortlistedApplications").textContent = count("shortlisted");
        }

        if ($("rejectedApplications")) {
            $("rejectedApplications").textContent = count("rejected");
        }
    }

    // Format date
    function formatDate(value) {
        if (!value) return "N/A";

        const date = new Date(value);

        if (isNaN(date.getTime())) return "N/A";

        return date.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    }

    // Recent Applications
    function displayRecentApplications() {
        const tbody = $("recentApplicationsBody");
        if (!tbody) return;

        const applications = getApplications().sort((a, b) =>
            new Date(b.appliedAt || 0) - new Date(a.appliedAt || 0)
        ).slice(0, 5);

        if (!applications.length) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="4">
                        No applications yet.
                        <a href="jobs.html">Find Jobs</a>
                    </td>
                </tr>`;
            return;
        }

        tbody.innerHTML = applications.map(app => `
            <tr>
                <td>${escapeHTML(app.jobTitle || "Job")}</td>
                <td>${escapeHTML(app.company || "Company")}</td>
                <td>${escapeHTML(formatDate(app.appliedAt))}</td>
                <td><span class="dashboard-status">
                    ${escapeHTML(app.status || "Pending")}
                </span></td>
            </tr>
        `).join("");
    }

    // Profile completion
    function updateProfileProgress() {
        const values = [
            currentUser.name,
            currentUser.email,
            currentUser.phone,
            currentUser.location,
            currentUser.education,
            currentUser.college,
            currentUser.passingYear,
            currentUser.skills,
            currentUser.experience,
            currentUser.jobPreference,
            currentUser.summary,
            currentUser.resumeName
        ];

        const completed = values.filter(value =>
            value !== null && value !== undefined &&
            String(value).trim() !== ""
        ).length;

        const percentage = Math.round((completed / values.length) * 100);

        if ($("profileProgressText")) {
            $("profileProgressText").textContent = percentage + "%";
        }

        if ($("profileProgressBar")) {
            $("profileProgressBar").style.width = percentage + "%";
        }
    }

    // Recommended Jobs
    function displayRecommendedJobs() {
        const container = $("recommendedJobs");
        if (!container) return;

        const jobs = readData("findjob_jobs").filter(job =>
            String(job.status || "Open").toLowerCase() === "open"
        ).slice(0, 4);

        if (!jobs.length) {
            container.innerHTML = "<p>No open jobs available currently.</p>";
            return;
        }

        container.innerHTML = jobs.map(job => `
            <div class="dashboard-item">
                <h3>${escapeHTML(job.title || "Job Opportunity")}</h3>
                <p>${escapeHTML(job.company || "Company")}</p>
                <p>${escapeHTML(job.location || "Location not specified")}</p>
                <p>${escapeHTML(job.salary || "Salary not specified")}</p>
                <a href="job-details.html?id=${encodeURIComponent(job.id || "")}">
                    View Job →
                </a>
            </div>
        `).join("");
    }

    // Upcoming Interviews
    function displayUpcomingInterviews() {
        const container = $("upcomingInterviews");
        if (!container) return;

        const now = new Date();

        const interviews = readData("findjob_interviews")
            .filter(belongsToStudent)
            .filter(interview => {
                const status = String(interview.status || "").toLowerCase();

                if (["cancelled", "canceled", "completed"].includes(status)) {
                    return false;
                }

                if (!interview.date) return false;

                const date = new Date(
                    interview.date + "T" + (interview.time || "23:59")
                );

                return !isNaN(date.getTime()) && date >= now;
            })
            .sort((a, b) =>
                new Date(a.date + "T" + (a.time || "23:59")) -
                new Date(b.date + "T" + (b.time || "23:59"))
            )
            .slice(0, 3);

        if (!interviews.length) {
            container.innerHTML = "<p>No upcoming interviews scheduled.</p>";
            return;
        }

        container.innerHTML = interviews.map(interview => `
            <div class="dashboard-item">
                <h3>${escapeHTML(interview.jobTitle || "Interview")}</h3>
                <p>${escapeHTML(interview.company || "Company")}</p>
                <p>${escapeHTML(formatDate(interview.date))}</p>
                <p>${escapeHTML(interview.time || "Time not specified")}</p>
            </div>
        `).join("");
    }

    // Initial Dashboard Load
    displayStudentName();
    updateStatistics();
    displayRecentApplications();
    updateProfileProgress();
    displayRecommendedJobs();
    displayUpcomingInterviews();

});
