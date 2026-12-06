
/* =========================================
   FINDJOB - APPLICATION STATUS TRACKING
   Updated Version
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    // 1. Student Login Check
    if (typeof checkUserRole === "function") {
        if (!checkUserRole("student")) return;
    }

    const currentUser =
        typeof getCurrentUser === "function"
            ? getCurrentUser()
            : null;

    if (!currentUser) {
        window.location.href = "../login.html";
        return;
    }

    // 2. HTML Elements
    const studentName = document.getElementById("statusStudentName");
    const logoutBtn = document.getElementById("statusLogout");
    const currentYear = document.getElementById("currentYear");

    const totalCount = document.getElementById("statusTotalCount");
    const progressCount = document.getElementById("statusProgressCount");
    const selectedCount = document.getElementById("statusSelectedCount");
    const rejectedCount = document.getElementById("statusRejectedCount");

    const applicationsList = document.getElementById("trackingApplicationsList");
    const emptyList = document.getElementById("trackingEmptyList");
    const listCount = document.getElementById("trackingListCount");

    const jobTitle = document.getElementById("trackingJobTitle");
    const companyName = document.getElementById("trackingCompanyName");
    const companyLogo = document.getElementById("trackingCompanyLogo");

    const appliedDate = document.getElementById("trackingAppliedDate");
    const applicationId = document.getElementById("trackingApplicationId");

    const currentStatus = document.getElementById("trackingCurrentStatus");
    const statusBadge = document.getElementById("trackingStatusBadge");

    const hrRemarks = document.getElementById("trackingHRRemarks");

    // Timeline
    const timelineApplied = document.getElementById("timelineApplied");
    const timelineReview = document.getElementById("timelineReview");
    const timelineShortlisted = document.getElementById("timelineShortlisted");
    const timelineFinal = document.getElementById("timelineFinal");

    const timelineAppliedDate = document.getElementById("timelineAppliedDate");
    const timelineReviewDate = document.getElementById("timelineReviewDate");
    const timelineFinalMessage = document.getElementById("timelineFinalMessage");
    const timelineFinalDate = document.getElementById("timelineFinalDate");

    // Interview Details
    const interviewBox = document.getElementById("trackingInterviewBox");
    const interviewDate = document.getElementById("trackingInterviewDate");
    const interviewTime = document.getElementById("trackingInterviewTime");
    const interviewMode = document.getElementById("trackingInterviewMode");
    const interviewLink = document.getElementById("trackingInterviewLink");

    let studentApplications = [];

    // 3. Student Name
    if (studentName) {
        studentName.textContent = currentUser.name || "Student";
    }

    if (currentYear) {
        currentYear.textContent = new Date().getFullYear();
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

    // 5. Safe LocalStorage Read
    function readStorage(key) {
        try {
            const data = JSON.parse(localStorage.getItem(key) || "[]");
            return Array.isArray(data) ? data : [];
        } catch (error) {
            console.error("Storage error:", key, error);
            return [];
        }
    }

    // 6. Normalize Status
    function normalizeStatus(application) {
        const status = String(application.status || "Pending")
            .trim()
            .toLowerCase();

        if (status === "accepted" || status === "selected") {
            return "Selected";
        }

        if (status === "interview scheduled" ||
            status === "interview") {
            return "Interview Scheduled";
        }

        if (status === "shortlisted") {
            return "Shortlisted";
        }

        if (status === "under review") {
            return "Under Review";
        }

        if (status === "rejected") {
            return "Rejected";
        }

        if (status === "withdrawn") {
            return "Withdrawn";
        }

        return "Pending";
    }

    // 7. Get Student Applications
    function getStudentApplications() {
        const allApplications = readStorage("findjob_applications");

        const studentEmail =
            String(currentUser.email || "").trim().toLowerCase();

        const studentId = String(currentUser.id || "");

        return allApplications.filter(application => {
            const email =
                String(application.studentEmail || "").trim().toLowerCase();

            const id = String(application.studentId || "");

            return (
                (studentEmail && email === studentEmail) ||
                (studentId && id === studentId)
            );
        });
    }

    // 8. Format Date
    function formatDate(value) {
        if (!value) return "Not available";

        const date = new Date(value);

        if (isNaN(date.getTime())) return "Not available";

        return date.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    }

    // 9. Format Time
    function formatTime(value) {
        if (!value) return "Not available";

        const parts = String(value).split(":");

        if (parts.length < 2) return value;

        let hours = Number(parts[0]);
        const minutes = parts[1];

        if (isNaN(hours)) return value;

        const period = hours >= 12 ? "PM" : "AM";

        hours = hours % 12 || 12;

        return hours + ":" + minutes + " " + period;
    }

    // 10. Summary Cards
    function updateSummary() {
        const total = studentApplications.length;

        const inProgress = studentApplications.filter(app => {
            return [
                "Pending",
                "Under Review",
                "Shortlisted",
                "Interview Scheduled"
            ].includes(normalizeStatus(app));
        }).length;

        const selected = studentApplications.filter(app =>
            normalizeStatus(app) === "Selected"
        ).length;

        const rejected = studentApplications.filter(app =>
            normalizeStatus(app) === "Rejected"
        ).length;

        if (totalCount) totalCount.textContent = total;
        if (progressCount) progressCount.textContent = inProgress;
        if (selectedCount) selectedCount.textContent = selected;
        if (rejectedCount) rejectedCount.textContent = rejected;
    }

    // 11. Application List Item
    function createApplicationItem(application) {
        const item = document.createElement("div");
        item.className = "tracking-application-item";

        item.setAttribute(
            "data-application-id",
            application.id || ""
        );

        const logo = document.createElement("div");
        logo.className = "tracking-list-logo";

        const company = application.company || "Company";
        logo.textContent = company.charAt(0).toUpperCase();

        const info = document.createElement("div");
        info.className = "tracking-list-info";

        const title = document.createElement("h4");
        title.textContent = application.jobTitle || "Untitled Job";

        const companyText = document.createElement("p");
        companyText.textContent = company;

        const status = document.createElement("span");
        status.className = "tracking-list-status";
        status.textContent = normalizeStatus(application);

        info.appendChild(title);
        info.appendChild(companyText);
        info.appendChild(status);

        item.appendChild(logo);
        item.appendChild(info);

        item.addEventListener("click", function () {
            showApplicationDetails(application);
        });

        return item;
    }

    // 12. Render Applications
    function renderApplicationsList() {
        if (!applicationsList) return;

        applicationsList.innerHTML = "";

        if (listCount) {
            listCount.textContent = studentApplications.length;
        }

        if (studentApplications.length === 0) {
            if (emptyList) emptyList.hidden = false;

            if (jobTitle) jobTitle.textContent = "No Applications Yet";

            if (companyName) {
                companyName.textContent =
                    "Apply for jobs to start tracking your applications.";
            }

            if (interviewBox) interviewBox.hidden = true;

            return;
        }

        if (emptyList) emptyList.hidden = true;

        const sortedApplications = [...studentApplications].sort(
            (a, b) =>
                new Date(b.appliedAt || 0) -
                new Date(a.appliedAt || 0)
        );

        sortedApplications.forEach(application => {
            applicationsList.appendChild(
                createApplicationItem(application)
            );
        });

        const params = new URLSearchParams(window.location.search);
        const requestedId = params.get("id");

        const requestedApplication = requestedId
            ? sortedApplications.find(app =>
                String(app.id) === requestedId
            )
            : null;

        showApplicationDetails(
            requestedApplication || sortedApplications[0]
        );
    }

    // 13. Reset Timeline
    function resetTimeline() {
        [
            timelineApplied,
            timelineReview,
            timelineShortlisted,
            timelineFinal
        ].forEach(item => {
            if (item) {
                item.classList.remove(
                    "completed",
                    "current",
                    "rejected"
                );
            }
        });
    }

    // 14. Update Timeline
    function updateTimeline(application) {
        resetTimeline();

        const status = normalizeStatus(application);

        if (timelineApplied) {
            timelineApplied.classList.add("completed");
        }

        if (timelineAppliedDate) {
            timelineAppliedDate.textContent =
                "Applied on " + formatDate(application.appliedAt);
        }

        const reviewReached = [
            "Under Review",
            "Shortlisted",
            "Interview Scheduled",
            "Selected",
            "Rejected"
        ].includes(status);

        if (reviewReached && timelineReview) {
            timelineReview.classList.add("completed");
        }

        if (timelineReviewDate) {
            timelineReviewDate.textContent = reviewReached
                ? "Application is under HR review"
                : "Waiting for HR review";
        }

        const shortlistedReached = [
            "Shortlisted",
            "Interview Scheduled",
            "Selected"
        ].includes(status);

        if (shortlistedReached && timelineShortlisted) {
            timelineShortlisted.classList.add("completed");
        }

        if (status === "Selected") {
            if (timelineFinal) {
                timelineFinal.classList.add("completed");
            }

            if (timelineFinalMessage) {
                timelineFinalMessage.textContent =
                    "Congratulations! Your application has been accepted.";
            }

            if (timelineFinalDate) {
                timelineFinalDate.textContent = "Selection confirmed";
            }

        } else if (status === "Rejected") {
            if (timelineFinal) {
                timelineFinal.classList.add("rejected");
            }

            if (timelineFinalMessage) {
                timelineFinalMessage.textContent =
                    "Your application was not selected for this position.";
            }

            if (timelineFinalDate) {
                timelineFinalDate.textContent = "Decision: Rejected";
            }

        } else {
            if (status === "Pending" && timelineApplied) {
                timelineApplied.classList.add("current");
            }

            if (status === "Under Review" && timelineReview) {
                timelineReview.classList.add("current");
            }

            if (
                ["Shortlisted", "Interview Scheduled"].includes(status) &&
                timelineShortlisted
            ) {
                timelineShortlisted.classList.add("current");
            }

            if (timelineFinalMessage) {
                timelineFinalMessage.textContent =
                    status === "Interview Scheduled"
                        ? "Your interview has been scheduled. Please check the interview details below."
                        : "Awaiting the final recruitment decision.";
            }

            if (timelineFinalDate) {
                timelineFinalDate.textContent =
                    status === "Interview Scheduled"
                        ? "Interview Scheduled"
                        : "Pending";
            }
        }

        if (status === "Withdrawn" && timelineFinal) {
            timelineFinal.classList.add("rejected");

            if (timelineFinalMessage) {
                timelineFinalMessage.textContent =
                    "This application has been withdrawn.";
            }

            if (timelineFinalDate) {
                timelineFinalDate.textContent = "Withdrawn";
            }
        }
    }

    // 15. Update Status Badge
    function updateStatusBadge(status) {
        if (currentStatus) {
            currentStatus.textContent = status;
        }

        if (!statusBadge) return;

        statusBadge.className = "tracking-status-badge";
        statusBadge.textContent = status;

        const statusClasses = {
            "Pending": "status-pending",
            "Under Review": "status-under-review",
            "Shortlisted": "status-shortlisted",
            "Interview Scheduled": "status-interview",
            "Selected": "status-selected",
            "Rejected": "status-rejected",
            "Withdrawn": "status-rejected"
        };

        statusBadge.classList.add(
            statusClasses[status] || "status-pending"
        );
    }

    // 16. Find Interview
    function getApplicationInterview(application) {
        const interviews = readStorage("findjob_interviews");

        return interviews.find(interview => {
            const sameApplication =
                String(interview.applicationId || "") ===
                String(application.id || "");

            const sameEmail =
                String(interview.studentEmail || "").toLowerCase() ===
                String(currentUser.email || "").toLowerCase();

            const sameStudent =
                String(interview.studentId || "") ===
                String(currentUser.id || "");

            return sameApplication && (sameEmail || sameStudent);
        }) || null;
    }

    // 17. Display Interview Details
    function updateInterviewDetails(application) {
        if (!interviewBox) return;

        const interview = getApplicationInterview(application);

        if (!interview) {
            interviewBox.hidden = true;
            return;
        }

        interviewBox.hidden = false;

        if (interviewDate) {
            interviewDate.textContent = formatDate(interview.date);
        }

        if (interviewTime) {
            interviewTime.textContent = formatTime(interview.time);
        }

        if (interviewMode) {
            interviewMode.textContent = interview.mode || "-";
        }

        if (interviewLink) {
            const link =
                interview.meetingLink ||
                interview.interviewLink ||
                "";

            if (/^https?:\/\//i.test(link)) {
                interviewLink.href = link;
                interviewLink.hidden = false;
                interviewLink.textContent = "Join Interview";
                interviewLink.target = "_blank";
                interviewLink.rel = "noopener noreferrer";
            } else {
                interviewLink.hidden = true;
                interviewLink.removeAttribute("href");
            }
        }
    }

    // 18. Show Application Details
    function showApplicationDetails(application) {
        if (!application) return;

        document.querySelectorAll(".tracking-application-item")
            .forEach(item => {
                item.classList.toggle(
                    "active",
                    item.getAttribute("data-application-id") ===
                    String(application.id || "")
                );
            });

        const company = application.company || "Company";
        const status = normalizeStatus(application);

        if (jobTitle) {
            jobTitle.textContent =
                application.jobTitle || "Untitled Job";
        }

        if (companyName) {
            companyName.textContent = company;
        }

        if (companyLogo) {
            companyLogo.textContent =
                company.charAt(0).toUpperCase();
        }

        if (appliedDate) {
            appliedDate.textContent =
                "Applied: " + formatDate(application.appliedAt);
        }

        if (applicationId) {
            applicationId.textContent =
                application.id || "N/A";
        }

        updateStatusBadge(status);
        updateTimeline(application);

        if (hrRemarks) {
            hrRemarks.textContent =
                application.hrRemarks ||
                "No feedback or remarks have been added by HR yet.";
        }

        updateInterviewDetails(application);

        const url = new URL(window.location.href);
        url.searchParams.set("id", application.id);
        window.history.replaceState({}, "", url);
    }

    // 19. Initial Load
    studentApplications = getStudentApplications();

    updateSummary();
    renderApplicationsList();

});
