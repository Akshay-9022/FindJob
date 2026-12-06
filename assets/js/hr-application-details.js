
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

    // 2. HTML Elements
    const hrName = document.getElementById("detailsHRName");
    const logoutBtn = document.getElementById("detailsLogout");

    const detailsContent = document.getElementById("applicationDetailsContent");
    const notFound = document.getElementById("applicationNotFound");
    const messageBox = document.getElementById("detailsMessage");

    const statusElement = document.getElementById("detailApplicationStatus");

    const shortlistBtn = document.getElementById("detailShortlistBtn");
    const acceptBtn = document.getElementById("detailAcceptBtn");
    const rejectBtn = document.getElementById("detailRejectBtn");

    const remarksInput = document.getElementById("hrRemarksInput");
    const saveRemarksBtn = document.getElementById("saveHRRemarks");

    const scheduleLink = document.getElementById("scheduleInterviewLink");
    const yearElement = document.getElementById("detailsYear");

    if (hrName) hrName.textContent = currentUser.name || "HR";
    if (yearElement) yearElement.textContent = new Date().getFullYear();

    // 3. Application ID
    const urlParams = new URLSearchParams(window.location.search);
    const applicationId = urlParams.get("id");

    // 4. LocalStorage Helpers
    function getStorage(key) {
        try {
            const data = JSON.parse(localStorage.getItem(key) || "[]");
            return Array.isArray(data) ? data : [];
        } catch (error) {
            console.error("Storage error:", error);
            return [];
        }
    }

    function saveStorage(key, data) {
        localStorage.setItem(key, JSON.stringify(data));
    }

    function getHRIdentifier() {
        return String(currentUser.id || currentUser.email || "")
            .trim()
            .toLowerCase();
    }

    // 5. Escape HTML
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

    // 6. Get HR Jobs
    function getMyJobs() {
        return getStorage("findjob_jobs").filter(function (job) {
            return String(job.hrId || "").trim().toLowerCase() ===
                getHRIdentifier();
        });
    }

    // 7. Application Ownership
    function isMyApplication(app) {
        if (!app) return false;

        const myJobIds = getMyJobs().map(job => String(job.id));

        return myJobIds.includes(String(app.jobId)) ||
            String(app.hrId || "").trim().toLowerCase() ===
            getHRIdentifier();
    }

    // 8. Find Application
    let applications = getStorage("findjob_applications");

    let application = applications.find(function (app) {
        return String(app.id) === String(applicationId);
    });

    if (!applicationId || !application || !isMyApplication(application)) {
        if (notFound) notFound.style.display = "block";
        if (detailsContent) detailsContent.style.display = "none";
        return;
    }

    // 9. Student Profile
    function getStudentProfile() {
        const users = getStorage("findjob_users");

        return users.find(function (user) {
            const sameId = application.studentId &&
                String(user.id) === String(application.studentId);

            const sameEmail = application.studentEmail &&
                String(user.email || "").toLowerCase() ===
                String(application.studentEmail).toLowerCase();

            return sameId || sameEmail;
        }) || {};
    }

    // 10. Date Format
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

    // 11. Display Text
    function setText(id, value, fallback = "Not provided") {
        const element = document.getElementById(id);

        if (element) {
            element.textContent =
                value !== undefined &&
                value !== null &&
                String(value).trim() !== ""
                    ? String(value)
                    : fallback;
        }
    }

    // 12. Status Class
    function getStatusClass(status) {
        const value = String(status || "Pending").toLowerCase();

        if (value === "shortlisted") return "status-shortlisted";
        if (value === "rejected") return "status-rejected";

        if (value === "accepted" || value === "selected") {
            return "status-accepted";
        }

        if (
            value === "interview scheduled" ||
            value === "interview"
        ) {
            return "status-interview";
        }

        return "status-pending";
    }

    // 13. Show Message
    function showMessage(text, type = "success") {
        if (!messageBox) return;

        messageBox.textContent = text;
        messageBox.style.display = "block";

        messageBox.style.background =
            type === "success" ? "#e4f7ed" : "#ffe8e8";

        messageBox.style.color =
            type === "success" ? "#18794e" : "#c62828";

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

        setTimeout(function () {
            messageBox.style.display = "none";
        }, 4000);
    }

    // 14. Student Skills
    function renderSkills(student) {
        const container = document.getElementById("studentSkills");
        if (!container) return;

        container.innerHTML = "";

        let skills = student.skills || [];

        if (typeof skills === "string") {
            skills = skills.split(",").map(skill => skill.trim());
        }

        if (!Array.isArray(skills) || skills.length === 0) {
            container.textContent = "Skills not provided.";
            return;
        }

        skills.forEach(function (skill) {
            if (!skill) return;

            const tag = document.createElement("span");
            tag.className = "skill-tag";
            tag.textContent = skill;

            container.appendChild(tag);
        });
    }

    // 15. Resume
    function renderResume(student) {
        const container = document.getElementById("studentResume");
        if (!container) return;

        container.innerHTML = "";

        const resume = student.resume || student.resumeFile || "";

        if (!resume) {
            container.textContent = "Resume not uploaded.";
            return;
        }

        const paragraph = document.createElement("p");
        paragraph.textContent = "Resume File: " + resume;
        container.appendChild(paragraph);

        const note = document.createElement("small");
        note.style.color = "#718096";
        note.textContent =
            "Actual resume viewing requires file upload and backend storage.";

        container.appendChild(note);
    }

    // 16. Load Application Details
    function loadApplicationDetails() {

        const student = getStudentProfile();

        const studentName =
            application.studentName || student.name || "Student";

        const studentEmail =
            application.studentEmail || student.email || "";

        const studentPhone =
            application.studentPhone || student.phone || "";

        setText("studentName", studentName);
        setText("studentEmail", studentEmail);

        setText("detailStudentName", studentName);
        setText("detailStudentEmail", studentEmail);
        setText("detailStudentPhone", studentPhone);

        setText(
            "studentInitial",
            studentName.trim().charAt(0).toUpperCase(),
            "S"
        );

        // Contact
        setText("detailStudentLocation", student.location);

        // Education
        setText("detailEducation", student.education);
        setText("detailCollege", student.college);
        setText("detailPassingYear", student.passingYear);
        setText("detailPercentage", student.percentage);

        // Experience
        setText("detailExperience", student.experience);
        setText("detailSummary", student.summary);

        // Skills and Resume
        renderSkills(student);
        renderResume(student);

        // Cover Letter
        setText(
            "studentCoverLetter",
            application.coverLetter,
            "No cover letter provided."
        );

        // Job Details
        const job = getStorage("findjob_jobs").find(function (item) {
            return String(item.id) === String(application.jobId);
        }) || {};

        setText("detailJobTitle", application.jobTitle || job.title);
        setText("detailCompany", application.company || job.company);
        setText("detailJobLocation", job.location);
        setText("detailJobType", job.type);
        setText("detailJobSalary", job.salary);

        // Application Details
        setText("detailApplicationId", application.id);
        setText("detailAppliedDate", formatDate(application.appliedAt));

        updateStatusDisplay();

        if (remarksInput) {
            remarksInput.value = application.hrRemarks || "";
        }

        // Schedule Interview Link
        if (scheduleLink) {
            scheduleLink.href =
                "schedule-interview.html?id=" +
                encodeURIComponent(application.id);
        }

        if (detailsContent) detailsContent.style.display = "block";
        if (notFound) notFound.style.display = "none";
    }

    // 17. Update Status Display
    function updateStatusDisplay() {
        if (!statusElement) return;

        const status = application.status || "Pending";

        statusElement.textContent = status;
        statusElement.className =
            "status-badge " + getStatusClass(status);

        const finalStatus = ["Rejected", "Accepted", "Selected"].includes(status);

        if (shortlistBtn) shortlistBtn.disabled = finalStatus;
        if (acceptBtn) acceptBtn.disabled =
            ["Rejected", "Accepted", "Selected"].includes(status);

        if (rejectBtn) rejectBtn.disabled = finalStatus;

        [shortlistBtn, acceptBtn, rejectBtn].forEach(function (button) {
            if (button) {
                button.style.opacity = button.disabled ? "0.5" : "1";
                button.style.cursor =
                    button.disabled ? "not-allowed" : "pointer";
            }
        });
    }

    // 18. Update Application in LocalStorage
    function updateApplication(changes) {
        const latestApplications = getStorage("findjob_applications");

        const index = latestApplications.findIndex(function (app) {
            return String(app.id) === String(application.id);
        });

        if (index === -1) {
            showMessage("Application not found.", "error");
            return false;
        }

        if (!isMyApplication(latestApplications[index])) {
            showMessage(
                "You are not authorized to update this application.",
                "error"
            );
            return false;
        }

        Object.assign(latestApplications[index], changes);

        application = latestApplications[index];

        saveStorage("findjob_applications", latestApplications);

        return true;
    }

    // 19. Change Application Status + Email
    function changeStatus(newStatus) {

        if (["Accepted", "Rejected"].includes(application.status)) {
            showMessage(
                "This application already has a final decision.",
                "error"
            );
            return;
        }

        const confirmed = confirm(
            "Are you sure you want to change application status to " +
            newStatus + "?"
        );

        if (!confirmed) return;

        const remarks = {
            Shortlisted:
                "Congratulations! You have been shortlisted.",
            Accepted:
                "Congratulations! Your application has been accepted.",
            Rejected:
                "Thank you for applying. Unfortunately, your application was not selected."
        };

        const updated = updateApplication({
            status: newStatus,
            hrRemarks: remarks[newStatus],
            updatedAt: new Date().toISOString()
        });

        if (!updated) return;

        updateStatusDisplay();

        if (remarksInput) {
            remarksInput.value = remarks[newStatus];
        }

        showMessage("Application status updated to " + newStatus + ".");

        // Open Student Email Draft
        if (window.FindJobEmail) {
            window.FindJobEmail.applicationStatus(
                application,
                newStatus,
                remarks[newStatus]
            );
        } else {
            showMessage(
                "Status saved. Email utility is not loaded. Please check email.js.",
                "error"
            );
        }
    }

    // 20. Status Buttons
    shortlistBtn?.addEventListener("click", function () {
        changeStatus("Shortlisted");
    });

    acceptBtn?.addEventListener("click", function () {
        changeStatus("Accepted");
    });

    rejectBtn?.addEventListener("click", function () {
        changeStatus("Rejected");
    });

    // 21. Save HR Remarks
    if (saveRemarksBtn) {
        saveRemarksBtn.addEventListener("click", function () {

            const remarks = remarksInput
                ? remarksInput.value.trim()
                : "";

            const updated = updateApplication({
                hrRemarks: remarks,
                remarksUpdatedAt: new Date().toISOString()
            });

            if (!updated) return;

            showMessage("HR remarks saved successfully.");
        });
    }

    // 22. Logout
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

    // 23. Initial Load
    loadApplicationDetails();

});
