
/* =========================================
   FINDJOB - STUDENT INTERVIEW MANAGEMENT
   File: assets/js/interview.js
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    // 1. Student Login Check
    if (typeof checkUserRole === "function") {
        if (!checkUserRole("student")) return;
    }

    const currentUser = typeof getCurrentUser === "function"
        ? getCurrentUser()
        : null;

    if (!currentUser) {
        window.location.href = "../login.html";
        return;
    }

    // 2. HTML Elements
    const studentName = document.getElementById("interviewStudentName");
    const logoutBtn = document.getElementById("interviewLogout");

    const totalInterviews = document.getElementById("totalInterviews");
    const upcomingInterviews = document.getElementById("upcomingInterviews");
    const completedInterviews = document.getElementById("completedInterviews");
    const cancelledInterviews = document.getElementById("cancelledInterviews");

    const searchInput = document.getElementById("interviewSearch");
    const filterSelect = document.getElementById("interviewFilter");
    const sortSelect = document.getElementById("interviewSort");

    const resultCount = document.getElementById("interviewResultCount");
    const interviewList = document.getElementById("interviewList");
    const emptyState = document.getElementById("noInterviewsFound");

    const currentYear = document.getElementById("currentYear");

    // 3. Student Name
    if (studentName) {
        studentName.textContent = currentUser.name || "Student";
    }

    // 4. Footer Year
    if (currentYear) {
        currentYear.textContent = new Date().getFullYear();
    }

    // 5. Logout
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

    // 6. LocalStorage Helper
    function getStorageData(key) {
        try {
            const data = JSON.parse(localStorage.getItem(key) || "[]");
            return Array.isArray(data) ? data : [];
        } catch (error) {
            console.error("Storage Error:", error);
            return [];
        }
    }

    // 7. Get Student Interviews
    function getStudentInterviews() {

        const allInterviews = getStorageData("findjob_interviews");

        const studentEmail = String(currentUser.email || "")
            .trim()
            .toLowerCase();

        const studentId = String(currentUser.id || "")
            .trim();

        return allInterviews.filter(function (interview) {

            const interviewEmail = String(interview.studentEmail || "")
                .trim()
                .toLowerCase();

            const interviewStudentId = String(interview.studentId || "")
                .trim();

            return (
                (studentEmail && interviewEmail === studentEmail) ||
                (studentId && interviewStudentId === studentId)
            );

        });
    }

    // 8. Interview Status
    function getInterviewStatus(interview) {

        const status = String(interview.status || "")
            .trim()
            .toLowerCase();

        if (status === "cancelled" || status === "canceled") {
            return "cancelled";
        }

        if (status === "completed") {
            return "completed";
        }

        if (!interview.date) {
            return "upcoming";
        }

        const interviewDate = new Date(
            interview.date + "T" + (interview.time || "23:59")
        );

        if (Number.isNaN(interviewDate.getTime())) {
            return "upcoming";
        }

        return interviewDate < new Date()
            ? "completed"
            : "upcoming";
    }

    // 9. Format Date
    function formatDate(value) {

        if (!value) return "Date not available";

        const date = new Date(value + "T00:00:00");

        if (Number.isNaN(date.getTime())) {
            return "Date not available";
        }

        return date.toLocaleDateString("en-IN", {
            weekday: "short",
            day: "2-digit",
            month: "long",
            year: "numeric"
        });
    }

    // 10. Format Time
    function formatTime(value) {

        if (!value) return "Time not available";

        const parts = String(value).split(":");

        if (parts.length < 2) return value;

        let hours = Number(parts[0]);
        const minutes = parts[1];

        if (Number.isNaN(hours)) return value;

        const period = hours >= 12 ? "PM" : "AM";

        hours = hours % 12 || 12;

        return hours + ":" + minutes + " " + period;
    }

    // 11. Safe HTML
    function escapeHTML(value) {

        return String(value ?? "").replace(/[&<>"']/g, function (char) {

            const entities = {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            };

            return entities[char];
        });
    }

    // 12. Safe Meeting Link
    function getSafeMeetingLink(link) {

        if (!link) return "";

        try {
            const url = new URL(link);

            if (
                url.protocol === "https:" ||
                url.protocol === "http:"
            ) {
                return url.href;
            }

        } catch (error) {
            return "";
        }

        return "";
    }

    // 13. Update Statistics
    function updateStatistics(interviews) {

        let upcoming = 0;
        let completed = 0;
        let cancelled = 0;

        interviews.forEach(function (interview) {

            const status = getInterviewStatus(interview);

            if (status === "upcoming") upcoming++;
            if (status === "completed") completed++;
            if (status === "cancelled") cancelled++;

        });

        if (totalInterviews) {
            totalInterviews.textContent = interviews.length;
        }

        if (upcomingInterviews) {
            upcomingInterviews.textContent = upcoming;
        }

        if (completedInterviews) {
            completedInterviews.textContent = completed;
        }

        if (cancelledInterviews) {
            cancelledInterviews.textContent = cancelled;
        }
    }

    // 14. Status Badge
    function getStatusBadge(status) {

        if (status === "completed") {
            return `
                <span class="interview-status-badge interview-status-completed">
                    <i class="fas fa-check-circle"></i> Completed
                </span>
            `;
        }

        if (status === "cancelled") {
            return `
                <span class="interview-status-badge interview-status-cancelled">
                    <i class="fas fa-times-circle"></i> Cancelled
                </span>
            `;
        }

        return `
            <span class="interview-status-badge interview-status-upcoming">
                <i class="fas fa-clock"></i> Upcoming
            </span>
        `;
    }

    // 15. Create Interview Card
    function createInterviewCard(interview) {

        const status = getInterviewStatus(interview);

        const jobTitle = escapeHTML(interview.jobTitle || "Job Interview");
        const company = escapeHTML(interview.company || "Company");

        const date = escapeHTML(formatDate(interview.date));
        const time = escapeHTML(formatTime(interview.time));

        const mode = String(interview.mode || "Not specified")
            .trim();

        const safeMode = escapeHTML(mode);

        const location = escapeHTML(
            interview.location || "Not provided"
        );

        const message = escapeHTML(
            interview.message || "No additional instructions provided."
        );

        const initial = escapeHTML(
            (interview.company || "C").trim().charAt(0).toUpperCase()
        );

        const meetingLink = getSafeMeetingLink(interview.meetingLink);

        // Meeting Information
        let meetingInformation = "";

        if (mode.toLowerCase() === "online") {

            meetingInformation = meetingLink
                ? `
                    <div class="interview-detail-item">
                        <div class="interview-detail-icon">
                            <i class="fas fa-video"></i>
                        </div>
                        <div>
                            <span>Meeting Link</span>
                            <strong>
                                <a href="${escapeHTML(meetingLink)}"
                                   target="_blank"
                                   rel="noopener noreferrer">
                                    Open Meeting Link
                                </a>
                            </strong>
                        </div>
                    </div>
                `
                : `
                    <div class="interview-detail-item">
                        <div class="interview-detail-icon">
                            <i class="fas fa-video"></i>
                        </div>
                        <div>
                            <span>Meeting Link</span>
                            <strong>Not provided by HR</strong>
                        </div>
                    </div>
                `;
        }

        if (mode.toLowerCase() === "offline") {

            meetingInformation = `
                <div class="interview-detail-item">
                    <div class="interview-detail-icon">
                        <i class="fas fa-location-dot"></i>
                    </div>
                    <div>
                        <span>Interview Location</span>
                        <strong>${location}</strong>
                    </div>
                </div>
            `;
        }

        if (mode.toLowerCase() === "phone") {

            meetingInformation = `
                <div class="interview-detail-item">
                    <div class="interview-detail-icon">
                        <i class="fas fa-phone"></i>
                    </div>
                    <div>
                        <span>Interview Type</span>
                        <strong>Phone Interview</strong>
                    </div>
                </div>
            `;
        }

        // Join Button
        const joinButton =
            status === "upcoming" &&
            mode.toLowerCase() === "online" &&
            meetingLink
                ? `
                    <a href="${escapeHTML(meetingLink)}"
                       target="_blank"
                       rel="noopener noreferrer"
                       class="interview-join-btn">
                        <i class="fas fa-video"></i>
                        Join Interview
                    </a>
                `
                : "";

        // Application Link
        const applicationLink = interview.applicationId
            ? "application-status.html?id=" +
                encodeURIComponent(interview.applicationId)
            : "application-status.html";

        return `
            <article class="interview-card">

                <div class="interview-card-header">

                    <div class="interview-company-info">

                        <div class="interview-company-logo">
                            ${initial}
                        </div>

                        <div class="interview-job-info">
                            <h3>${jobTitle}</h3>
                            <p>${company}</p>
                        </div>

                    </div>

                    ${getStatusBadge(status)}

                </div>

                <div class="interview-card-details">

                    <div class="interview-detail-item">
                        <div class="interview-detail-icon">
                            <i class="fas fa-calendar"></i>
                        </div>
                        <div>
                            <span>Interview Date</span>
                            <strong>${date}</strong>
                        </div>
                    </div>

                    <div class="interview-detail-item">
                        <div class="interview-detail-icon">
                            <i class="fas fa-clock"></i>
                        </div>
                        <div>
                            <span>Interview Time</span>
                            <strong>${time}</strong>
                        </div>
                    </div>

                    <div class="interview-detail-item">
                        <div class="interview-detail-icon">
                            <i class="fas fa-building"></i>
                        </div>
                        <div>
                            <span>Interview Mode</span>
                            <strong>${safeMode}</strong>
                        </div>
                    </div>

                    ${meetingInformation}

                </div>

                <div class="interview-message-box">

                    <h4>
                        <i class="fas fa-info-circle"></i>
                        Instructions from HR
                    </h4>

                    <p>${message}</p>

                </div>

                <div class="interview-card-footer">

                    <a href="${applicationLink}"
                       class="interview-application-link">
                        <i class="fas fa-file-lines"></i>
                        View Application
                    </a>

                    ${joinButton}

                </div>

            </article>
        `;
    }

    // 16. Render Interviews
    function renderInterviews() {

        const allInterviews = getStudentInterviews();

        // Statistics
        updateStatistics(allInterviews);

        if (!interviewList) return;

        const keyword = searchInput
            ? searchInput.value.trim().toLowerCase()
            : "";

        const selectedFilter = filterSelect
            ? filterSelect.value
            : "all";

        const selectedSort = sortSelect
            ? sortSelect.value
            : "soonest";

        // Search and Filter
        let filteredInterviews = allInterviews.filter(function (interview) {

            const searchText = [
                interview.jobTitle,
                interview.company,
                interview.mode,
                interview.location,
                interview.message
            ].join(" ").toLowerCase();

            const matchesSearch = searchText.includes(keyword);

            const status = getInterviewStatus(interview);

            const matchesFilter =
                selectedFilter === "all" ||
                selectedFilter === status;

            return matchesSearch && matchesFilter;
        });

        // Sort
        filteredInterviews.sort(function (a, b) {

            const dateA = new Date(
                (a.date || "9999-12-31") +
                "T" + (a.time || "23:59")
            ).getTime();

            const dateB = new Date(
                (b.date || "9999-12-31") +
                "T" + (b.time || "23:59")
            ).getTime();

            return selectedSort === "latest"
                ? dateB - dateA
                : dateA - dateB;
        });

        // Result Count
        if (resultCount) {
            resultCount.textContent =
                "Showing " + filteredInterviews.length +
                " interview(s)";
        }

        // Empty State
        if (filteredInterviews.length === 0) {

            interviewList.innerHTML = "";

            if (emptyState) {
                emptyState.hidden = false;
            }

            return;
        }

        if (emptyState) {
            emptyState.hidden = true;
        }

        // Display Cards
        interviewList.innerHTML = filteredInterviews
            .map(createInterviewCard)
            .join("");
    }

    // 17. Search Event
    if (searchInput) {
        searchInput.addEventListener("input", renderInterviews);
    }

    // 18. Filter Event
    if (filterSelect) {
        filterSelect.addEventListener("change", renderInterviews);
    }

    // 19. Sort Event
    if (sortSelect) {
        sortSelect.addEventListener("change", renderInterviews);
    }

    // 20. Initial Load
    renderInterviews();

});
