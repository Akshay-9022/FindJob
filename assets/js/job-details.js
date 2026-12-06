
/* =========================================
   FINDJOB - JOB DETAILS JAVASCRIPT
   File: assets/js/job-details.js
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    // =====================================
    // 1. STUDENT LOGIN CHECK
    // =====================================

    if (typeof checkUserRole === "function") {
        checkUserRole("student");
    }

    const currentUser = typeof getCurrentUser === "function"
        ? getCurrentUser()
        : null;

    if (!currentUser || currentUser.role !== "student") {
        return;
    }

    // =====================================
    // 2. STORAGE KEYS
    // =====================================

    const JOB_STORAGE_KEY = "findjob_jobs";
    const USER_STORAGE_KEY = "findjob_users";
    const APPLICATION_STORAGE_KEY = "findjob_applications";

    // =====================================
    // 3. HTML ELEMENTS
    // =====================================

    const jobDetailsContent = document.getElementById("jobDetailsContent");
    const jobNotFound = document.getElementById("jobNotFound");

    const applyJobBtn = document.getElementById("applyJobBtn");
    const applyStatusText = document.getElementById("applyStatusText");

    const applicationModal = document.getElementById("applicationModal");
    const closeApplicationModal = document.getElementById("closeApplicationModal");

    const jobApplicationForm = document.getElementById("jobApplicationForm");

    const applicantName = document.getElementById("applicantName");
    const applicantEmail = document.getElementById("applicantEmail");
    const applicantPhone = document.getElementById("applicantPhone");

    const coverLetter = document.getElementById("coverLetter");
    const applicationMessage = document.getElementById("applicationMessage");
    const modalJobTitle = document.getElementById("modalJobTitle");

    const submitApplicationBtn = document.getElementById("submitApplicationBtn");

    // =====================================
    // 4. HELPER FUNCTIONS
    // =====================================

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

    function getJSON(key, fallback) {
        try {
            const value = JSON.parse(localStorage.getItem(key));

            return value === null ? fallback : value;
        } catch (error) {
            return fallback;
        }
    }

    function formatSalary(salary) {
        return "₹" + Number(salary || 0).toLocaleString("en-IN") + "/month";
    }

    function formatDate(date) {
        if (!date) return "Recently posted";

        const parsedDate = new Date(date);

        if (isNaN(parsedDate.getTime())) {
            return "Recently posted";
        }

        return parsedDate.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric"
        });
    }

    function showMessage(message, type) {
        if (!applicationMessage) return;

        applicationMessage.textContent = message;
        applicationMessage.className = type;
    }

    // =====================================
    // 5. GET CURRENT STUDENT DETAILS
    // =====================================

    const users = getJSON(USER_STORAGE_KEY, []);

    const registeredStudent = Array.isArray(users)
        ? users.find(function (user) {
            return (
                user.email &&
                user.email.toLowerCase() === currentUser.email.toLowerCase()
            );
        })
        : null;

    const student = registeredStudent || currentUser;

    // Fill application form automatically

    if (applicantName) {
        applicantName.value = student.name || "";
    }

    if (applicantEmail) {
        applicantEmail.value = student.email || "";
    }

    if (applicantPhone) {
        applicantPhone.value = student.phone || "";
    }

    // Student name in header

    const jobsStudentName = document.getElementById("jobsStudentName");

    if (jobsStudentName) {
        jobsStudentName.textContent = student.name || "Student";
    }

    // Logout

    const logoutButton = document.getElementById("jobsLogout");

    if (logoutButton) {
        logoutButton.addEventListener("click", function () {
            if (typeof logoutUser === "function") {
                logoutUser();
            }
        });
    }

    // Footer year

    const currentYear = document.getElementById("currentYear");

    if (currentYear) {
        currentYear.textContent = new Date().getFullYear();
    }

    // =====================================
    // 6. GET JOB ID FROM URL
    // =====================================

    const urlParams = new URLSearchParams(window.location.search);
    const jobId = urlParams.get("id");

    const jobs = getJSON(JOB_STORAGE_KEY, []);

    const job = Array.isArray(jobs)
        ? jobs.find(function (item) {
            return String(item.id) === String(jobId);
        })
        : null;

    // =====================================
    // 7. GET APPLICATIONS
    // =====================================

    function getApplications() {
        const applications = getJSON(
            APPLICATION_STORAGE_KEY,
            []
        );

        return Array.isArray(applications) ? applications : [];
    }

    function saveApplications(applications) {
        localStorage.setItem(
            APPLICATION_STORAGE_KEY,
            JSON.stringify(applications)
        );
    }

    // =====================================
    // 8. CHECK ALREADY APPLIED
    // =====================================

    function hasAlreadyApplied() {

        const applications = getApplications();

        return applications.some(function (application) {

            const sameJob =
                String(application.jobId) === String(job.id);

            const sameStudent =
                application.studentEmail &&
                application.studentEmail.toLowerCase() ===
                currentUser.email.toLowerCase();

            return sameJob && sameStudent;

        });
    }

    // =====================================
    // 9. DISPLAY JOB DETAILS
    // =====================================

    function displayJobDetails() {

        if (!job) {

            if (jobDetailsContent) {
                jobDetailsContent.hidden = true;
            }

            if (jobNotFound) {
                jobNotFound.hidden = false;
            }

            return;
        }

        const status = String(job.status || "Open").toLowerCase();

        const isActive = ![
            "closed",
            "inactive",
            "rejected",
            "expired"
        ].includes(status);

        // Job heading

        document.getElementById("detailJobTitle").textContent =
            job.title || "Job Title";

        document.getElementById("detailCompanyName").textContent =
            job.company || "Company";

        document.getElementById("detailLocation").textContent =
            job.location || "Not specified";

        document.getElementById("detailSalary").textContent =
            formatSalary(job.salary);

        document.getElementById("detailExperience").textContent =
            job.experience || "Not specified";

        // Company logo

        const companyInitial = String(
            job.company || "C"
        ).charAt(0).toUpperCase();

        document.getElementById("detailCompanyLogo").innerHTML =
            escapeHTML(companyInitial);

        document.getElementById("detailCompanyInitial").textContent =
            companyInitial;

        // Description

        document.getElementById("detailDescription").textContent =
            job.description || "No description available.";

        // Responsibilities

        const responsibilities = Array.isArray(job.responsibilities)
            ? job.responsibilities
            : [
                "Complete assigned tasks within the given deadlines.",
                "Work collaboratively with the team.",
                "Maintain quality and professional standards.",
                "Continuously learn and improve technical skills."
            ];

        document.getElementById("detailResponsibilities").innerHTML =
            responsibilities.map(function (item) {
                return `<li>${escapeHTML(item)}</li>`;
            }).join("");

        // Skills

        const skills = Array.isArray(job.skills) ? job.skills : [];

        document.getElementById("detailSkills").innerHTML =
            skills.length
                ? skills.map(function (skill) {
                    return `<span>${escapeHTML(skill)}</span>`;
                }).join("")
                : "<span>Not specified</span>";

        // Requirements

        const requirements = Array.isArray(job.requirements)
            ? job.requirements
            : [
                "Relevant educational qualification.",
                "Good communication and teamwork skills.",
                "Willingness to learn and grow."
            ];

        document.getElementById("detailRequirements").innerHTML =
            requirements.map(function (item) {
                return `<li>${escapeHTML(item)}</li>`;
            }).join("");

        // Job overview

        document.getElementById("detailPostedDate").textContent =
            formatDate(job.postedAt);

        document.getElementById("detailJobType").textContent =
            job.type || "Not specified";

        document.getElementById("detailWorkMode").textContent =
            job.workMode || "Not specified";

        document.getElementById("detailCategory").textContent =
            job.category || "Not specified";

        document.getElementById("detailVacancies").textContent =
            job.vacancies || 1;

        // Company information

        document.getElementById("detailCompanyAboutName").textContent =
            job.company || "Company";

        document.getElementById("detailCompanyDescription").textContent =
            job.companyDescription ||
            `${job.company || "This company"} is offering a career opportunity for talented candidates.`;

        // Job status and Apply button

        const badge = document.querySelector(".job-details-badge");

        if (badge) {
            badge.textContent = isActive ? "Active Job" : "Job Closed";
            badge.classList.toggle("closed-job-badge", !isActive);
        }

        if (!isActive) {
            applyJobBtn.disabled = true;
            applyJobBtn.textContent = "Job Closed";

            if (applyStatusText) {
                applyStatusText.textContent =
                    "This job is no longer accepting applications.";
            }

            return;
        }

        // Already applied?

        if (hasAlreadyApplied()) {

            applyJobBtn.disabled = true;
            applyJobBtn.innerHTML =
                '<i class="fas fa-check-circle"></i> Already Applied';

            if (applyStatusText) {
                applyStatusText.textContent =
                    "Your application has already been submitted.";
            }

        } else {

            applyJobBtn.disabled = false;

            if (applyStatusText) {
                applyStatusText.textContent =
                    "Start your application today.";
            }

        }

    }

    // =====================================
    // 10. OPEN APPLICATION MODAL
    // =====================================

    function openApplicationModal() {

        if (!job || !applicationModal) return;

        if (hasAlreadyApplied()) {
            showMessage("You have already applied for this job.", "error");
            return;
        }

        if (modalJobTitle) {
            modalJobTitle.textContent =
                "Applying for: " + job.title + " at " + job.company;
        }

        if (applicationMessage) {
            applicationMessage.textContent = "";
            applicationMessage.className = "";
        }

        applicationModal.hidden = false;
        document.body.style.overflow = "hidden";
    }

    // =====================================
    // 11. CLOSE APPLICATION MODAL
    // =====================================

    function closeModal() {

        if (!applicationModal) return;

        applicationModal.hidden = true;
        document.body.style.overflow = "";
    }

    if (applyJobBtn) {
        applyJobBtn.addEventListener("click", openApplicationModal);
    }

    if (closeApplicationModal) {
        closeApplicationModal.addEventListener("click", closeModal);
    }

    if (applicationModal) {

        applicationModal.addEventListener("click", function (event) {

            if (event.target === applicationModal) {
                closeModal();
            }

        });

    }

    document.addEventListener("keydown", function (event) {

        if (event.key === "Escape" && applicationModal && !applicationModal.hidden) {
            closeModal();
        }

    });

    // =====================================
    // 12. SUBMIT APPLICATION
    // =====================================

    if (jobApplicationForm) {

        jobApplicationForm.addEventListener("submit", function (event) {

            event.preventDefault();

            if (!job || !applyJobBtn || !job.status) {
                // Continue with default active status when status is omitted.
            }

            if (!job) {
                showMessage("Job information is unavailable.", "error");
                return;
            }

            if (![
                "closed",
                "inactive",
                "rejected",
                "expired"
            ].includes(String(job.status || "Open").toLowerCase())) {
                // Job is open.
            } else {
                showMessage("This job is closed and cannot accept applications.", "error");
                return;
            }

            if (hasAlreadyApplied()) {
                showMessage("You have already applied for this job.", "error");
                displayJobDetails();
                return;
            }

            const name = applicantName.value.trim();
            const email = applicantEmail.value.trim().toLowerCase();
            const phone = applicantPhone.value.trim();
            const message = coverLetter.value.trim();

            if (!name || !email || !phone) {
                showMessage("Please fill all required fields.", "error");
                return;
            }

            const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            if (!emailPattern.test(email)) {
                showMessage("Please enter a valid email address.", "error");
                return;
            }

            const phonePattern = /^[6-9][0-9]{9}$/;

            if (!phonePattern.test(phone)) {
                showMessage("Please enter a valid 10-digit Indian mobile number.", "error");
                return;
            }

            if (email !== currentUser.email.toLowerCase()) {
                showMessage("Please use the email address linked to your student account.", "error");
                return;
            }

            const applications = getApplications();

            const application = {

                id: "APP-" + Date.now(),

                studentId: student.id || currentUser.id || currentUser.email,

                studentName: name,

                studentEmail: email,

                studentPhone: phone,

                jobId: job.id,

                jobTitle: job.title,

                company: job.company,

                hrId: job.hrId || "",

                coverLetter: message,

                status: "Pending",

                appliedAt: new Date().toISOString(),

                interviewDate: "",

                interviewTime: "",

                interviewMode: "",

                interviewLink: "",

                hrRemarks: ""

            };

            applications.push(application);

            try {

                saveApplications(applications);

                showMessage(
                    "Congratulations! Your application has been submitted successfully.",
                    "success"
                );

                submitApplicationBtn.disabled = true;
                submitApplicationBtn.textContent = "Application Submitted";

                applyJobBtn.disabled = true;
                applyJobBtn.innerHTML =
                    '<i class="fas fa-check-circle"></i> Already Applied';

                if (applyStatusText) {
                    applyStatusText.textContent =
                        "Your application has been submitted successfully.";
                }

                // Close modal after a short delay

                setTimeout(function () {

                    closeModal();

                    // Show confirmation after closing

                    if (applyStatusText) {
                        applyStatusText.textContent =
                            "Application submitted successfully! Check My Applications.";
                    }

                }, 1800);

            } catch (error) {

                showMessage(
                    "Unable to save your application. Please try again.",
                    "error"
                );

            }

        });

    }

    // =====================================
    // 13. INITIALIZE PAGE
    // =====================================

    if (job) {
        displayJobDetails();

        // Open application modal directly if Apply Now
        // was clicked from the jobs listing page.

        if (urlParams.get("apply") === "1") {
            openApplicationModal();
        }

    } else {

        if (jobDetailsContent) {
            jobDetailsContent.hidden = true;
        }

        if (jobNotFound) {
            jobNotFound.hidden = false;
        }

    }

});
