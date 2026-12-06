
document.addEventListener("DOMContentLoaded", function () {

    const registerForm = document.getElementById("registerForm");

    if (!registerForm) return;

    // Form fields
    const roleOptions = document.querySelectorAll('input[name="role"]');

    const studentRoleOption = document.getElementById("studentRoleOption");
    const hrRoleOption = document.getElementById("hrRoleOption");

    const companyField = document.getElementById("companyField");
    const educationField = document.getElementById("educationField");

    const nameInput = document.getElementById("registerName");
    const emailInput = document.getElementById("registerEmail");
    const phoneInput = document.getElementById("registerPhone");

    const companyInput = document.getElementById("companyName");
    const educationInput = document.getElementById("education");

    const passwordInput = document.getElementById("registerPassword");
    const confirmPasswordInput = document.getElementById("confirmPassword");

    const termsCheckbox = document.getElementById("termsAccepted");
    const messageBox = document.getElementById("registerMessage");

    const togglePassword = document.getElementById("toggleRegisterPassword");


    // Get selected role
    function getSelectedRole() {
        return document.querySelector('input[name="role"]:checked').value;
    }


    // Show registration message
    function showMessage(message, type) {

        messageBox.textContent = message;
        messageBox.className = "auth-message " + type;
        messageBox.style.display = "block";

        messageBox.scrollIntoView({
            behavior: "smooth",
            block: "nearest"
        });
    }


    // Clear message
    function clearMessage() {

        messageBox.textContent = "";
        messageBox.className = "auth-message";
        messageBox.style.display = "none";
    }


    // Role selection
    function updateRoleFields() {

        const selectedRole = getSelectedRole();

        studentRoleOption.classList.toggle(
            "active",
            selectedRole === "student"
        );

        hrRoleOption.classList.toggle(
            "active",
            selectedRole === "hr"
        );

        if (selectedRole === "hr") {

            companyField.hidden = false;
            educationField.hidden = true;

            companyInput.required = true;
            educationInput.required = false;

        } else {

            companyField.hidden = true;
            educationField.hidden = false;

            companyInput.required = false;
            educationInput.required = false;

            companyInput.value = "";
        }

        clearMessage();
    }


    roleOptions.forEach(function (radio) {

        radio.addEventListener("change", updateRoleFields);

    });

    updateRoleFields();


    // Show / Hide Password
    if (togglePassword) {

        togglePassword.addEventListener("click", function () {

            if (passwordInput.type === "password") {

                passwordInput.type = "text";

                togglePassword.innerHTML =
                    '<i class="fa-regular fa-eye-slash"></i>';

            } else {

                passwordInput.type = "password";

                togglePassword.innerHTML =
                    '<i class="fa-regular fa-eye"></i>';
            }

        });

    }


    // Mobile number - only digits
    phoneInput.addEventListener("input", function () {

        phoneInput.value = phoneInput.value
            .replace(/\D/g, "")
            .slice(0, 10);

    });


    // Registration Submit
    registerForm.addEventListener("submit", function (event) {

        event.preventDefault();

        clearMessage();

        const role = getSelectedRole();

        const name = nameInput.value.trim();
        const email = emailInput.value.trim().toLowerCase();
        const phone = phoneInput.value.trim();

        const company = companyInput.value.trim();
        const education = educationInput.value.trim();

        const password = passwordInput.value;
        const confirmPassword = confirmPasswordInput.value;


        // Name validation
        if (name.length < 3) {

            showMessage(
                "Please enter your full name (minimum 3 characters).",
                "error"
            );

            nameInput.focus();
            return;
        }


        // Email validation
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(email)) {

            showMessage(
                "Please enter a valid email address.",
                "error"
            );

            emailInput.focus();
            return;
        }


        // Phone validation
        const phonePattern = /^[6-9][0-9]{9}$/;

        if (!phonePattern.test(phone)) {

            showMessage(
                "Enter a valid 10-digit Indian mobile number.",
                "error"
            );

            phoneInput.focus();
            return;
        }


        // HR company validation
        if (role === "hr" && company.length < 2) {

            showMessage(
                "Please enter your company name.",
                "error"
            );

            companyInput.focus();
            return;
        }


        // Password validation
        if (password.length < 6) {

            showMessage(
                "Password must contain at least 6 characters.",
                "error"
            );

            passwordInput.focus();
            return;
        }


        // Confirm password
        if (password !== confirmPassword) {

            showMessage(
                "Password and Confirm Password do not match.",
                "error"
            );

            confirmPasswordInput.focus();
            return;
        }


        // Terms validation
        if (!termsCheckbox.checked) {

            showMessage(
                "Please accept the Terms & Conditions.",
                "error"
            );

            return;
        }


        // Get existing users
        let users = [];

        try {

            users = JSON.parse(
                localStorage.getItem("findjob_users") || "[]"
            );

            if (!Array.isArray(users)) {
                users = [];
            }

        } catch (error) {

            showMessage(
                "Unable to read existing accounts. Please clear the demo site data and try again.",
                "error"
            );

            return;
        }


        // Check duplicate email
        const existingUser = users.find(function (user) {

            return user.email &&
                user.email.toLowerCase() === email;

        });

        if (existingUser) {

            showMessage(
                "This email is already registered. Please login instead.",
                "error"
            );

            return;
        }


        // Create new account
        const newUser = {

            id: "USER-" + Date.now(),

            name: name,

            email: email,

            phone: phone,

            password: password,

            role: role,

            company: role === "hr" ? company : "",

            education: role === "student" ? education : "",

            createdAt: new Date().toISOString()

        };


        // Save account
        try {

            users.push(newUser);

            localStorage.setItem(
                "findjob_users",
                JSON.stringify(users)
            );

        } catch (error) {

            showMessage(
                "Account could not be saved. Please check your browser storage.",
                "error"
            );

            return;
        }


        // Success
        showMessage(
            "Account created successfully! Redirecting to Login...",
            "success"
        );

        registerForm.reset();

        updateRoleFields();

        setTimeout(function () {

            window.location.href = "login.html";

        }, 1500);

    });

});
