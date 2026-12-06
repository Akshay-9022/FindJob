
/* =========================================
   FINDJOB - HR DASHBOARD
   File: assets/js/hr.js
========================================= */

document.addEventListener("DOMContentLoaded", function () {
    if (typeof checkUserRole === "function" && !checkUserRole("hr")) {
        return;
    }

    const currentUser = typeof getCurrentUser === "function"
        ? getCurrentUser()
        : null;

    if (!currentUser || currentUser.role !== "hr") {
        window.location.href = "../login.html";
        return;
    }

    const KEYS = {
        jobs: "findjob_jobs",
        applications: "findjob_applications",
        interviews: "findjob_interviews"
    };

    function readData(key) {
        try {
            const value = JSON.parse(localStorage.getItem(key) || "[]");
            return Array.isArray(value) ? value : [];
        } catch (error) {
            console.error("Unable to read:", key, error);
            return [];
        }
    }

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, function (char) {
            return {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            }[char];
        });
    }

    function formatDate(value) {
        if (!value) return "Not available";

        const date = new Date(value);
        if (Number.isNaN(date.getTime())) return "Not available";

        return date.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    }

    function getHRIdentifier() {
        return String(currentUser.id || currentUser.email || "")
            .trim()
            .toLowerCase();
    }

    function isMyJob(job) {
        return String(job.hrId || "").trim().toLowerCase() === getHRIdentifier();
    }

    function getMyJobs() {
        return readData(KEYS.jobs).filter(isMyJob);
    }

    function getMyApplications() {
        const jobs = getMyJobs();
        const jobIds = jobs.map(job => String(job.id));

        return readData(KEYS.applications).filter(application => {
            const belongsToJob = jobIds.includes(String(application.jobId));
            const belongsToHR = String(application.hrId || "")
                .trim()
                .toLowerCase() === getHRIdentifier();

            return belongsToJob || belongsToHR;
        });
    }

    function getMyInterviews() {
        const applications = getMyApplications();
        const applicationIds = applications.map(item => String(item.id));
        const jobIds = getMyJobs().map(item => String(item.id));

        return readData(KEYS.interviews).filter(interview => {
            return (
                applicationIds.includes(String(interview.applicationId)) ||
                jobIds.includes(String(interview.jobId)) ||
                String(interview.hrId || "").trim().toLowerCase() === getHRIdentifier()
            );
        });
    }

    // HR NAME AND COMPANY
    const hrName = currentUser.name || "HR Manager";
    const companyName = currentUser.company || "Your Company";

    const headerName = document.getElementById("hrHeaderName");
    const welcomeName = document.getElementById("welcomeHRName");
    const welcomeCompany = document.getElementById("welcomeCompanyName");

    if (headerName) headerName.textContent = hrName;
    if (welcomeName) welcomeName.textContent = hrName;
    if (welcomeCompany) {
        welcomeCompany.textContent =
            companyName + " - Manage your recruitment process and find the right talent.";
    }

    // DASHBOARD COUNTS
    function updateStatistics() {
        const jobs = getMyJobs();
        const applications = getMyApplications();

        const pending = applications.filter(item =>
            String(item.status || "Pending").toLowerCase() === "pending"
        );

        const shortlisted = applications.filter(item =>
            String(item.status || "").toLowerCase() === "shortlisted"
        );

        const totalJobs = document.getElementById("hrTotalJobs");
        const totalApplications = document.getElementById("hrTotalApplications");
        const pendingApplications = document.getElementById("hrPendingApplications");
        const shortlistedApplications = document.getElementById("hrShortlistedApplications");

        if (totalJobs) totalJobs.textContent = jobs.length;
        if (totalApplications) totalApplications.textContent = applications.length;
        if (pendingApplications) pendingApplications.textContent = pending.length;
        if (shortlistedApplications) shortlistedApplications.textContent = shortlisted.length;
    }

    // RECENT APPLICATIONS - HTML TABLE HAS 4 COLUMNS
    function renderRecentApplications() {
        const container = document.getElementById("hrRecentApplications");
        if (!container) return;

        const applications = getMyApplications()
            .sort((a, b) => new Date(b.appliedAt || 0) - new Date(a.appliedAt || 0))
            .slice(0, 5);

        if (applications.length === 0) {
            container.innerHTML = `
                <tr>
                    <td colspan="4" style="text-align:center;padding:25px;color:#718096;">
                        No applications received yet.
                    </td>
                </tr>
            `;
            return;
        }

        container.innerHTML = applications.map(application => `
            <tr>
                <td>${escapeHTML(application.studentName || "Student")}</td>
                <td>${escapeHTML(application.jobTitle || "Job")}</td>
                <td>${escapeHTML(formatDate(application.appliedAt))}</td>
                <td>
                    <span class="status-${escapeHTML(
                        String(application.status || "Pending").toLowerCase().replace(/\s+/g, "-")
                    )}">
                        ${escapeHTML(application.status || "Pending")}
                    </span>
                </td>
            </tr>
        `).join("");
    }

    // RECENT JOBS
    function renderRecentJobs() {
        const container = document.getElementById("hrRecentJobs");
        if (!container) return;

        const jobs = getMyJobs()
            .sort((a, b) => new Date(b.postedAt || 0) - new Date(a.postedAt || 0))
            .slice(0, 4);

        if (jobs.length === 0) {
            container.innerHTML = `
                <div style="grid-column:1/-1;text-align:center;padding:25px;color:#718096;">
                    <p>You have not posted any jobs yet.</p>
                    <a href="post-job.html">Post your first job</a>
                </div>
            `;
            return;
        }

        container.innerHTML = jobs.map(job => `
            <div class="hr-job-item">
                <h3>${escapeHTML(job.title || "Untitled Job")}</h3>
                <p>${escapeHTML(job.location || "Location not specified")}</p>
                <p>${escapeHTML(job.type || "Job type not specified")}</p>
                <p>Status: ${escapeHTML(job.status || "Open")}</p>
                <a href="manage-jobs.html">Manage Job</a>
            </div>
        `).join("");
    }

    // UPCOMING INTERVIEWS
    function renderUpcomingInterviews() {
        const container = document.getElementById("hrUpcomingInterviews");
        if (!container) return;

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const interviews = getMyInterviews()
            .filter(interview => {
                if (!interview.date) return false;

                const date = new Date(interview.date);
                if (Number.isNaN(date.getTime())) return false;

                date.setHours(0, 0, 0, 0);

                const status = String(interview.status || "").toLowerCase();

                return date >= today &&
                    status !== "cancelled" &&
                    status !== "completed";
            })
            .sort((a, b) => {
                const dateCompare = new Date(a.date) - new Date(b.date);
                return dateCompare || String(a.time || "").localeCompare(String(b.time || ""));
            })
            .slice(0, 4);

        if (interviews.length === 0) {
            container.innerHTML = `
                <div style="text-align:center;padding:20px;color:#718096;">
                    No upcoming interviews scheduled.
                </div>
            `;
            return;
        }

        container.innerHTML = interviews.map(interview => `
            <div class="hr-upcoming-item">
                <div>
                    <h3>${escapeHTML(interview.studentName || "Student")}</h3>
                    <p>${escapeHTML(interview.jobTitle || "Job")}</p>
                    <p>${escapeHTML(interview.mode || "Interview")} Interview</p>
                </div>
                <div class="hr-upcoming-date">
                    <div>${escapeHTML(formatDate(interview.date))}</div>
                    <div>${escapeHTML(interview.time || "")}</div>
                </div>
            </div>
        `).join("");
    }

    // FOOTER YEAR
    const footerYear = document.getElementById("hrCurrentYear");
    if (footerYear) {
        footerYear.textContent = new Date().getFullYear();
    }

    // LOGOUT
    const logoutButton = document.getElementById("hrLogout");

    if (logoutButton) {
        logoutButton.addEventListener("click", function () {
            if (confirm("Are you sure you want to logout?")) {
                if (typeof logoutUser === "function") {
                    logoutUser();
                } else {
                    sessionStorage.removeItem("findjob_currentUser");
                    localStorage.removeItem("findjob_currentUser");
                    window.location.href = "../login.html";
                }
            }
        });
    }

    updateStatistics();
    renderRecentApplications();
    renderRecentJobs();
    renderUpcomingInterviews();
});
