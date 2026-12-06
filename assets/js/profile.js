
/* =========================================
   FINDJOB - STUDENT PROFILE MANAGEMENT
   File: assets/js/profile.js
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    // Check Student Login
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

    // DOM Elements
    const profileForm = document.getElementById("studentProfileForm");
    const logoutBtn = document.getElementById("profileLogout");
    const profileMessage = document.getElementById("profileMessage");

    const resumeInput = document.getElementById("profileResume");
    const resumeFileName = document.getElementById("resumeFileName");

    const profileCompletionText = document.getElementById("profileCompletionText");
    const profileCompletionBar = document.getElementById("profileCompletionBar");

    const currentYear = document.getElementById("currentYear");

    // Profile Fields
    const fields = {
        name: document.getElementById("profileName"),
        email: document.getElementById("profileEmail"),
        phone: document.getElementById("profilePhone"),
        location: document.getElementById("profileLocation"),

        education: document.getElementById("profileEducation"),
        college: document.getElementById("profileCollege"),
        passingYear: document.getElementById("profilePassingYear"),
        percentage: document.getElementById("profilePercentage"),

        skills: document.getElementById("profileSkills"),
        experience: document.getElementById("profileExperience"),
        jobPreference: document.getElementById("profileJobPreference"),
        summary: document.getElementById("profileSummary")
    };

    let selectedResumeName = currentUser.resumeName || "";

    // Footer Year
    if (currentYear) {
        currentYear.textContent = new Date().getFullYear();
    }

    // Logout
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

    // Read Storage Safely
    function getUsers() {

        try {
            const users = JSON.parse(
                localStorage.getItem("findjob_users") || "[]"
            );

            return Array.isArray(users) ? users : [];

        } catch (error) {
            console.error("Unable to read users:", error);
            return [];
        }

    }

    // Get Current Login Storage
    function getLoginStorage() {

        if (sessionStorage.getItem("findjob_currentUser")) {
            return sessionStorage;
        }

        return localStorage;
    }

    // Display Message
    function showMessage(message, type) {

        if (!profileMessage) return;

        profileMessage.textContent = message;
        profileMessage.className = "profile-message " + type;

        profileMessage.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });

    }

    // Clear Message
    function clearMessage() {

        if (!profileMessage) return;

        profileMessage.textContent = "";
        profileMessage.className = "profile-message";

    }

    // Safe Text
    function safeValue(value) {
        return value === null || value === undefined ? "" : String(value);
    }

    // Set Input Value
    function setFieldValue(field, value) {

        if (field) {
            field.value = safeValue(value);
        }

    }

    // Update Profile Header
    function updateProfileHeader(user) {

        const displayName = document.getElementById("profileDisplayName");
        const displayEmail = document.getElementById("profileDisplayEmail");
        const avatar = document.getElementById("profileAvatar");
        const headerName = document.getElementById("profileStudentName");

        const name = user.name || "Student";
        const email = user.email || "";

        if (displayName) {
            displayName.textContent = name;
        }

        if (displayEmail) {
            displayEmail.textContent = email;
        }

        if (headerName) {
            headerName.textContent = name;
        }

        if (avatar) {
            avatar.textContent = name.trim().charAt(0).toUpperCase() || "S";
        }

    }

    // Load Profile Data
    function loadProfile() {

        setFieldValue(fields.name, currentUser.name);
        setFieldValue(fields.email, currentUser.email);
        setFieldValue(fields.phone, currentUser.phone);
        setFieldValue(fields.location, currentUser.location);

        setFieldValue(fields.education, currentUser.education);
        setFieldValue(fields.college, currentUser.college);
        setFieldValue(fields.passingYear, currentUser.passingYear);
        setFieldValue(fields.percentage, currentUser.percentage);

        setFieldValue(fields.skills, currentUser.skills);
        setFieldValue(fields.experience, currentUser.experience);
        setFieldValue(fields.jobPreference, currentUser.jobPreference);
        setFieldValue(fields.summary, currentUser.summary);

        selectedResumeName = currentUser.resumeName || "";

        if (resumeFileName) {
            resumeFileName.textContent = selectedResumeName
                ? "Saved resume: " + selectedResumeName
                : "No resume selected";
        }

        updateProfileHeader(currentUser);
        updateCompletion();

    }

    // Populate Passing Years
    function populatePassingYears() {

        const yearSelect = fields.passingYear;

        if (!yearSelect) return;

        const selectedYear = safeValue(currentUser.passingYear);

        const currentYearValue = new Date().getFullYear();

        for (
            let year = currentYearValue + 2;
            year >= 1990;
            year--
        ) {

            const option = document.createElement("option");

            option.value = String(year);
            option.textContent = String(year);

            yearSelect.appendChild(option);

        }

        yearSelect.value = selectedYear;

    }

    // Calculate Profile Completion
    function updateCompletion() {

        const completionFields = [
            fields.name,
            fields.email,
            fields.phone,
            fields.location,
            fields.education,
            fields.college,
            fields.passingYear,
            fields.skills,
            fields.experience,
            fields.jobPreference,
            fields.summary
        ];

        let completed = 0;

        completionFields.forEach(function (field) {

            if (field && field.value.trim() !== "") {
                completed++;
            }

        });

        if (selectedResumeName) {
            completed++;
        }

        const totalFields = completionFields.length + 1;

        const percentage = Math.round(
            (completed / totalFields) * 100
        );

        if (profileCompletionText) {
            profileCompletionText.textContent = percentage + "%";
        }

        if (profileCompletionBar) {
            profileCompletionBar.style.width = percentage + "%";
        }

    }

    // Live Completion Update
    Object.values(fields).forEach(function (field) {

        if (field) {
            field.addEventListener("input", updateCompletion);
            field.addEventListener("change", updateCompletion);
        }

    });

    // Resume Selection
    if (resumeInput) {

        resumeInput.addEventListener("change", function () {

            clearMessage();

            const file = resumeInput.files[0];

            if (!file) return;

            const allowedExtensions = ["pdf", "doc", "docx"];

            const extension = file.name.split(".").pop().toLowerCase();

            if (!allowedExtensions.includes(extension)) {

                showMessage(
                    "Please select a PDF, DOC or DOCX resume.",
                    "error"
                );

                resumeInput.value = "";
                return;

            }

            if (file.size > 5 * 1024 * 1024) {

                showMessage(
                    "Resume file size must be less than 5 MB.",
                    "error"
                );

                resumeInput.value = "";
                return;

            }

            selectedResumeName = file.name;

            if (resumeFileName) {
                resumeFileName.textContent =
                    "Selected resume: " + file.name;
            }

            updateCompletion();

        });

    }

    // Save Profile
    if (profileForm) {

        profileForm.addEventListener("submit", function (event) {

            event.preventDefault();

            clearMessage();

            const name = fields.name.value.trim();
            const email = fields.email.value.trim().toLowerCase();
            const phone = fields.phone.value.trim();

            // Required Field Validation
            if (!name || !email || !phone) {

                showMessage(
                    "Please fill all required personal information.",
                    "error"
                );

                return;

            }

            // Email Validation
            const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            if (!emailPattern.test(email)) {

                showMessage(
                    "Please enter a valid email address.",
                    "error"
                );

                fields.email.focus();
                return;

            }

            // Indian Phone Validation
            const phonePattern = /^[6-9]\d{9}$/;

            if (!phonePattern.test(phone)) {

                showMessage(
                    "Please enter a valid 10-digit Indian mobile number.",
                    "error"
                );

                fields.phone.focus();
                return;

            }

            // Read Users
            const users = getUsers();

            const currentEmail = String(currentUser.email || "").toLowerCase();

            // Find User
            const userIndex = users.findIndex(function (user) {

                const sameId =
                    currentUser.id &&
                    user.id &&
                    String(user.id) === String(currentUser.id);

                const sameEmail =
                    user.email &&
                    String(user.email).toLowerCase() === currentEmail;

                return sameId || sameEmail;

            });

            if (userIndex === -1) {

                showMessage(
                    "Your account was not found. Please login again.",
                    "error"
                );

                return;

            }

            // Prevent Duplicate Email
            const duplicateEmail = users.some(function (user, index) {

                return (
                    index !== userIndex &&
                    user.email &&
                    String(user.email).toLowerCase() === email
                );

            });

            if (duplicateEmail) {

                showMessage(
                    "This email address is already registered with another account.",
                    "error"
                );

                fields.email.focus();
                return;

            }

            // Updated Profile
            const updatedUser = {
                ...users[userIndex],

                name: name,
                email: email,
                phone: phone,
                location: fields.location.value.trim(),

                education: fields.education.value,
                college: fields.college.value.trim(),
                passingYear: fields.passingYear.value,
                percentage: fields.percentage.value.trim(),

                skills: fields.skills.value.trim(),
                experience: fields.experience.value,
                jobPreference: fields.jobPreference.value.trim(),
                summary: fields.summary.value.trim(),

                resumeName: selectedResumeName,

                updatedAt: new Date().toISOString()
            };

            // Update User in Storage
            users[userIndex] = updatedUser;

            try {

                localStorage.setItem(
                    "findjob_users",
                    JSON.stringify(users)
                );

                // Update Current Login Session
                const loginStorage = getLoginStorage();

                loginStorage.setItem(
                    "findjob_currentUser",
                    JSON.stringify(updatedUser)
                );

                // Update Local Reference
                Object.assign(currentUser, updatedUser);

                updateProfileHeader(updatedUser);
                updateCompletion();

                showMessage(
                    "Your profile has been updated successfully!",
                    "success"
                );

            } catch (error) {

                console.error("Profile save error:", error);

                showMessage(
                    "Unable to save your profile. Please check browser storage.",
                    "error"
                );

            }

        });

    }

    // Reset Form
    if (profileForm) {

        profileForm.addEventListener("reset", function () {

            setTimeout(function () {

                selectedResumeName = currentUser.resumeName || "";

                if (resumeFileName) {
                    resumeFileName.textContent = selectedResumeName
                        ? "Saved resume: " + selectedResumeName
                        : "No resume selected";
                }

                clearMessage();
                updateCompletion();

            }, 0);

        });

    }

    // Initial Setup
    populatePassingYears();
    loadProfile();

});
