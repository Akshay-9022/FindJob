
/* =========================================
   FINDJOB - POST JOB
   File: assets/js/post-job.js
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    // HR LOGIN VERIFICATION
    if (typeof checkUserRole === "function") {
        if (!checkUserRole("hr")) return;
    }

    const currentUser =
        typeof getCurrentUser === "function"
            ? getCurrentUser()
            : null;

    if (!currentUser || currentUser.role !== "hr") {
        window.location.href = "../login.html";
        return;
    }

    const JOBS_KEY = "findjob_jobs";

    const form = document.getElementById("postJobForm");
    const messageBox = document.getElementById("postJobMessage");
    const hrName = document.getElementById("postHRName");
    const footerYear = document.getElementById("postJobYear");
    const logoutButton = document.getElementById("postJobLogout");

    // HR DETAILS
    if (hrName) {
        hrName.textContent = currentUser.name || "HR";
    }

    if (footerYear) {
        footerYear.textContent = new Date().getFullYear();
    }

    // GET JOBS
    function getJobs() {
        try {
            const jobs = JSON.parse(localStorage.getItem(JOBS_KEY) || "[]");
            return Array.isArray(jobs) ? jobs : [];
        } catch (error) {
            console.error("Unable to read jobs:", error);
            return [];
        }
    }

    // SAVE JOBS
    function saveJobs(jobs) {
        localStorage.setItem(JOBS_KEY, JSON.stringify(jobs));
    }

    // MESSAGE
    function showMessage(message, type) {

        if (!messageBox) return;

        messageBox.textContent = message;
        messageBox.className = "form-message " + type;

        messageBox.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });
    }

    // DATE VALIDATION
    function getTodayDate() {
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, "0");
        const day = String(today.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }

    const deadlineInput = document.getElementById("jobDeadline");

    if (deadlineInput) {
        deadlineInput.min = getTodayDate();
    }

    // LOGOUT
    if (logoutButton) {
        logoutButton.addEventListener("click", function () {

            if (confirm("Are you sure you want to logout?")) {

                if (typeof logoutUser === "function") {
                    logoutUser();
                } else {
                    localStorage.removeItem("findjob_currentUser");
                    sessionStorage.removeItem("findjob_currentUser");
                    window.location.href = "../login.html";
                }
            }
        });
    }

    // FORM SUBMISSION
    if (form) {

        form.addEventListener("submit", function (event) {

            event.preventDefault();

            const title = document.getElementById("jobTitle").value.trim();
            const category = document.getElementById("jobCategory").value;
            const location = document.getElementById("jobLocation").value.trim();
            const type = document.getElementById("jobType").value;
            const workMode = document.getElementById("workMode").value;
            const experience = document.getElementById("jobExperience").value;
            const salary = document.getElementById("jobSalary").value.trim();
            const vacancies = Number(document.getElementById("jobVacancies").value);
            const deadline = document.getElementById("jobDeadline").value;
            const description = document.getElementById("jobDescription").value.trim();
            const responsibilities = document.getElementById("jobResponsibilities").value.trim();
            const requirements = document.getElementById("jobRequirements").value.trim();
            const skillsInput = document.getElementById("jobSkills").value.trim();

            // REQUIRED FIELD VALIDATION
            if (
                !title ||
                !category ||
                !location ||
                !type ||
                !workMode ||
                !experience ||
                !salary ||
                !vacancies ||
                !deadline ||
                !description ||
                !skillsInput
            ) {
                showMessage("Please fill all required fields.", "error");
                return;
            }

            if (vacancies < 1 || !Number.isInteger(vacancies)) {
                showMessage("Please enter a valid number of vacancies.", "error");
                return;
            }

            if (deadline < getTodayDate()) {
                showMessage("Application deadline cannot be in the past.", "error");
                return;
            }

            // SKILLS ARRAY
            const skills = skillsInput
                .split(",")
                .map(function (skill) {
                    return skill.trim();
                })
                .filter(Boolean);

            if (skills.length === 0) {
                showMessage("Please enter at least one required skill.", "error");
                return;
            }

            // HR ID
            const hrId = String(
                currentUser.id || currentUser.email
            );

            // CREATE JOB
            const newJob = {
                id: "JOB-" + Date.now(),

                title: title,
                company: currentUser.company || "Company",
                hrId: hrId,
                hrEmail: currentUser.email || "",

                location: location,
                category: category,
                type: type,
                workMode: workMode,
                experience: experience,

                salary: salary,
                vacancies: vacancies,
                deadline: deadline,

                description: description,
                responsibilities: responsibilities,
                requirements: requirements,
                skills: skills,

                postedAt: new Date().toISOString(),
                status: "Open"
            };

            // SAVE JOB
            try {

                const jobs = getJobs();

                jobs.unshift(newJob);

                saveJobs(jobs);

                showMessage(
                    "Congratulations! Your job has been published successfully.",
                    "success"
                );

                form.reset();

                if (deadlineInput) {
                    deadlineInput.min = getTodayDate();
                }

                // Redirect to Manage Jobs after a short delay
                setTimeout(function () {
                    window.location.href = "manage-jobs.html";
                }, 1800);

            } catch (error) {

                console.error("Job publishing error:", error);

                showMessage(
                    "Unable to publish job. Please check browser storage and try again.",
                    "error"
                );

            }

        });

    }

});
