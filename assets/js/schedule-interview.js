
/* =========================================
   FINDJOB - HR SCHEDULE INTERVIEW
   HR schedules interview and emails STUDENT
   File: assets/js/schedule-interview.js
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    // 1. HR AUTHENTICATION
    if (typeof checkUserRole === "function") {
        if (!checkUserRole("hr")) return;
    }

    const currentUser = typeof getCurrentUser === "function"
        ? getCurrentUser()
        : null;

    if (!currentUser || currentUser.role !== "hr") {
        window.location.href = "../login.html";
        return;
    }

    const hrId = String(currentUser.id || currentUser.email || "")
        .trim()
        .toLowerCase();

    // 2. HTML ELEMENTS
    const content = document.getElementById("scheduleContent");
    const notFound = document.getElementById("scheduleNotFound");
    const form = document.getElementById("scheduleInterviewForm");
    const messageBox = document.getElementById("scheduleMessage");

    const dateInput = document.getElementById("interviewDate");
    const timeInput = document.getElementById("interviewTime");
    const modeInput = document.getElementById("interviewMode");

    const meetingLinkGroup = document.getElementById("meetingLinkGroup");
    const locationGroup = document.getElementById("locationGroup");

    const meetingLinkInput = document.getElementById("meetingLink");
    const locationInput = document.getElementById("interviewLocation");
    const instructionsInput = document.getElementById("interviewMessage");

    const sendEmailCheckbox = document.getElementById("sendInterviewEmail");
    const submitButton = document.getElementById("scheduleSubmitBtn");

    // 3. STORAGE HELPERS
    function readStorage(key) {
        try {
            const data = JSON.parse(localStorage.getItem(key) || "[]");
            return Array.isArray(data) ? data : [];
        } catch (error) {
            console.error("FindJob storage error:", key, error);
            return [];
        }
    }

    function saveStorage(key, data) {
        localStorage.setItem(key, JSON.stringify(data));
    }

    // 4. GET APPLICATION ID
    const params = new URLSearchParams(window.location.search);
    const applicationId = params.get("id");

    function showNotFound() {
        if (content) content.style.display = "none";
        if (notFound) notFound.style.display = "block";
    }

    if (!applicationId) {
        showNotFound();
        return;
    }

    // 5. FIND HR'S JOBS
    const jobs = readStorage("findjob_jobs");

    const myJobs = jobs.filter(function (job) {
        return String(job.hrId || "").trim().toLowerCase() === hrId;
    });

    const myJobIds = myJobs.map(job => String(job.id));

    // 6. FIND APPLICATION
    let applications = readStorage("findjob_applications");

    const application = applications.find(function (app) {
        const belongsToHR =
            myJobIds.includes(String(app.jobId)) ||
            String(app.hrId || "").trim().toLowerCase() === hrId;

        return String(app.id) === String(applicationId) && belongsToHR;
    });

    if (!application) {
        showNotFound();
        return;
    }

    // 7. FIND JOB
    const job = jobs.find(function (item) {
        return String(item.id) === String(application.jobId);
    }) || {};

    // 8. DISPLAY STUDENT AND HR DETAILS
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

    const studentName = application.studentName || "Student";
    const hrName = currentUser.name || "HR Team";
    const hrEmail = currentUser.email || "";

    setText("scheduleHRName", hrName, "HR");
    setText("scheduleHREmail", hrEmail, "Email not provided");

    setText(
        "scheduleStudentInitial",
        studentName.charAt(0).toUpperCase(),
        "S"
    );

    setText("scheduleStudentName", studentName);
    setText("scheduleStudentEmail", application.studentEmail);
    setText("scheduleStudentPhone", application.studentPhone);

    setText(
        "scheduleJobTitle",
        application.jobTitle || job.title
    );

    setText(
        "scheduleCompany",
        application.company || job.company
    );

    setText("scheduleApplicationId", application.id);
    setText("scheduleYear", new Date().getFullYear());

    if (content) content.style.display = "block";
    if (notFound) notFound.style.display = "none";

    // 9. MESSAGE
    function showMessage(text, type = "success") {
        if (!messageBox) return;

        messageBox.textContent = text;
        messageBox.style.display = "block";

        messageBox.style.background =
            type === "error" ? "#fee2e2" : "#dcfce7";

        messageBox.style.color =
            type === "error" ? "#b91c1c" : "#166534";

        messageBox.scrollIntoView({
            behavior: "smooth",
            block: "nearest"
        });
    }

    // 10. TODAY'S DATE
    function getTodayDate() {
        const today = new Date();

        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, "0");
        const day = String(today.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }

    if (dateInput) {
        dateInput.min = getTodayDate();
    }

    // 11. INTERVIEW MODE FIELDS
    function updateModeFields() {
        const mode = modeInput ? modeInput.value : "";

        if (meetingLinkGroup) {
            meetingLinkGroup.style.display =
                mode === "Online" ? "block" : "none";
        }

        if (locationGroup) {
            locationGroup.style.display =
                mode === "Offline" ? "block" : "none";
        }

        if (meetingLinkInput) {
            meetingLinkInput.required = mode === "Online";
        }

        if (locationInput) {
            locationInput.required = mode === "Offline";
        }
    }

    if (modeInput) {
        modeInput.addEventListener("change", updateModeFields);
        updateModeFields();
    }

    // 12. LOGOUT
    document.getElementById("scheduleLogout")
        ?.addEventListener("click", function () {

            if (typeof logoutUser === "function") {
                logoutUser();
            } else {
                localStorage.removeItem("findjob_currentUser");
                sessionStorage.removeItem("findjob_currentUser");
                window.location.href = "../login.html";
            }
        });

    // 13. VALIDATE MEETING URL
    function isValidMeetingURL(value) {
        try {
            const url = new URL(value);

            return url.protocol === "https:" ||
                url.protocol === "http:";
        } catch (error) {
            return false;
        }
    }

    // 14. SUBMIT INTERVIEW FORM
    if (!form) {
        console.error("Schedule Interview form not found.");
        return;
    }

    form.addEventListener("submit", function (event) {

        event.preventDefault();

        const date = dateInput.value;
        const time = timeInput.value;
        const mode = modeInput.value;

        const meetingLink = meetingLinkInput
            ? meetingLinkInput.value.trim()
            : "";

        const location = locationInput
            ? locationInput.value.trim()
            : "";

        const instructions = instructionsInput
            ? instructionsInput.value.trim()
            : "";

        // REQUIRED FIELDS
        if (!date || !time || !mode) {
            showMessage("Please fill all required fields.", "error");
            return;
        }

        // PAST DATE
        if (date < getTodayDate()) {
            showMessage("Please select a future interview date.", "error");
            return;
        }

        // PAST TIME TODAY
        if (date === getTodayDate()) {
            const selectedDateTime = new Date(date + "T" + time);

            if (selectedDateTime <= new Date()) {
                showMessage("Please select a future interview time.", "error");
                return;
            }
        }

        if (!["Online", "Offline", "Phone"].includes(mode)) {
            showMessage("Please select a valid interview mode.", "error");
            return;
        }

        if (mode === "Online" && !isValidMeetingURL(meetingLink)) {
            showMessage("Please enter a valid online meeting link.", "error");
            return;
        }

        if (mode === "Offline" && !location) {
            showMessage("Please enter the interview location.", "error");
            return;
        }

        // STUDENT EMAIL VALIDATION IF EMAIL IS SELECTED
        const shouldSendEmail = sendEmailCheckbox
            ? sendEmailCheckbox.checked
            : true;

        const studentEmail = String(
            application.studentEmail || ""
        ).trim();

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (shouldSendEmail && !emailPattern.test(studentEmail)) {
            showMessage(
                "Student email address is missing or invalid. Please update the student's registered email.",
                "error"
            );
            return;
        }

        // READ LATEST APPLICATIONS
        applications = readStorage("findjob_applications");

        const latestApplication = applications.find(function (app) {
            return String(app.id) === String(applicationId);
        });

        if (!latestApplication) {
            showMessage("Application not found.", "error");
            return;
        }

        const latestBelongsToHR =
            myJobIds.includes(String(latestApplication.jobId)) ||
            String(latestApplication.hrId || "").trim().toLowerCase() === hrId;

        if (!latestBelongsToHR) {
            showMessage(
                "You are not authorized to schedule this interview.",
                "error"
            );
            return;
        }

        // READ LATEST INTERVIEWS
        const interviews = readStorage("findjob_interviews");

        const existingInterview = interviews.find(function (item) {
            return (
                String(item.applicationId) === String(applicationId) &&
                !["Cancelled", "Completed"].includes(item.status)
            );
        });

        if (existingInterview) {
            showMessage(
                "Interview already scheduled for this application.",
                "error"
            );
            return;
        }

        // 15. CREATE INTERVIEW OBJECT
        const interview = {
            id: "INT-" + Date.now(),

            applicationId: latestApplication.id,

            studentId: latestApplication.studentId || "",
            studentEmail: studentEmail,
            studentName: latestApplication.studentName || "Student",

            jobId: latestApplication.jobId,
            jobTitle: latestApplication.jobTitle || job.title || "",
            company: latestApplication.company || job.company || "",

            hrId: hrId,
            hrName: hrName,
            hrEmail: hrEmail,

            date: date,
            time: time,
            mode: mode,

            meetingLink: mode === "Online" ? meetingLink : "",
            location: mode === "Offline" ? location : "",

            message: instructions,

            status: "Scheduled",

            createdAt: new Date().toISOString()
        };

        // 16. SAVE INTERVIEW
        const updatedInterviews = [
            ...interviews,
            interview
        ];

        saveStorage("findjob_interviews", updatedInterviews);

        // 17. UPDATE APPLICATION STATUS
        const updatedApplications = applications.map(function (app) {

            if (String(app.id) !== String(applicationId)) {
                return app;
            }

            return {
                ...app,

                status: "Interview Scheduled",

                interviewDate: date,
                interviewTime: time,
                interviewMode: mode,

                interviewLink:
                    mode === "Online" ? meetingLink : "",

                interviewLocation:
                    mode === "Offline" ? location : "",

                hrRemarks: instructions,

                hrId: app.hrId || hrId,
                hrEmail: hrEmail,

                updatedAt: new Date().toISOString()
            };
        });

        saveStorage("findjob_applications", updatedApplications);

        // 18. PREVENT DUPLICATE SUBMISSION
        if (submitButton) {
            submitButton.disabled = true;
            submitButton.textContent = "Interview Scheduled";
        }

        // 19. EMAIL TO STUDENT
        if (shouldSendEmail) {

            if (
                window.FindJobEmail &&
                typeof window.FindJobEmail.interviewScheduled === "function"
            ) {

                showMessage(
                    "Interview scheduled successfully. Opening the email draft for the student."
                );

                window.FindJobEmail.interviewScheduled(interview);

            } else {

                showMessage(
                    "Interview saved successfully, but email.js is not loaded.",
                    "error"
                );
            }

        } else {

            showMessage(
                "Interview scheduled successfully! Student's application status has been updated. Email notification was not selected."
            );
        }

    });

});
