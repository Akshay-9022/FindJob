
/* =====================================
   FIND JOB - AUTHENTICATION SYSTEM
===================================== */

// GET ELEMENTS

const loginForm = document.getElementById("loginForm");

const loginEmail = document.getElementById("loginEmail");

const loginPassword = document.getElementById("loginPassword");

const loginMessage = document.getElementById("loginMessage");

const togglePassword = document.getElementById("togglePassword");

const studentRole = document.getElementById("studentRole");

const hrRole = document.getElementById("hrRole");


// =====================================
// ROLE SELECTION
// =====================================

const roleOptions = document.querySelectorAll(".role-option");

roleOptions.forEach(function(option) {

    option.addEventListener("click", function() {

        roleOptions.forEach(function(item) {
            item.classList.remove("active");
        });

        option.classList.add("active");

    });

});


// GET SELECTED ROLE

function getSelectedRole() {

    const selectedRole = document.querySelector(
        'input[name="role"]:checked'
    );

    return selectedRole ? selectedRole.value : "student";

}


// =====================================
// PASSWORD SHOW / HIDE
// =====================================

if (togglePassword) {

    togglePassword.addEventListener("click", function() {

        if (loginPassword.type === "password") {

            loginPassword.type = "text";

            togglePassword.innerHTML =
                '<i class="fa-regular fa-eye-slash"></i>';

        } else {

            loginPassword.type = "password";

            togglePassword.innerHTML =
                '<i class="fa-regular fa-eye"></i>';

        }

    });

}


// =====================================
// SHOW MESSAGE
// =====================================

function showLoginMessage(message, type) {

    if (!loginMessage) return;

    loginMessage.textContent = message;

    loginMessage.className = "auth-message " + type;

}


// =====================================
// LOGIN FUNCTION
// =====================================

if (loginForm) {

    loginForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const email = loginEmail.value.trim().toLowerCase();

        const password = loginPassword.value;

        const role = getSelectedRole();

        // BASIC VALIDATION

        if (!email || !password) {

            showLoginMessage(
                "Please enter your email and password.",
                "error"
            );

            return;

        }

        if (password.length < 6) {

            showLoginMessage(
                "Password must contain at least 6 characters.",
                "error"
            );

            return;

        }

        // GET REGISTERED USERS

        let users = [];

        try {

            users = JSON.parse(
                localStorage.getItem("findjob_users")
            ) || [];

        } catch (error) {

            showLoginMessage(
                "Account data is invalid. Please register again.",
                "error"
            );

            return;

        }

        // FIND USER

        const user = users.find(function(item) {

            return (
                item.email.toLowerCase() === email &&
                item.password === password &&
                item.role === role
            );

        });

        // INVALID LOGIN

        if (!user) {

            showLoginMessage(
                "Invalid email, password or selected account type.",
                "error"
            );

            return;

        }

        // CREATE LOGIN SESSION

        const currentUser = {

            id: user.id,

            name: user.name,

            email: user.email,

            role: user.role,

            company: user.company || "",

            loginTime: new Date().toISOString()

        };

        // REMEMBER ME OPTION

        const rememberMe = document.getElementById("rememberMe");

        if (rememberMe && rememberMe.checked) {

            localStorage.setItem(
                "findjob_currentUser",
                JSON.stringify(currentUser)
            );

            sessionStorage.removeItem("findjob_currentUser");

        } else {

            sessionStorage.setItem(
                "findjob_currentUser",
                JSON.stringify(currentUser)
            );

            localStorage.removeItem("findjob_currentUser");

        }

        showLoginMessage(
            "Login successful! Redirecting...",
            "success"
        );

        // ROLE BASED REDIRECTION

        setTimeout(function() {

            if (user.role === "student") {

                window.location.href =
                    "student/dashboard.html";

            } else if (user.role === "hr") {

                window.location.href =
                    "hr/dashboard.html";

            }

        }, 1000);

    });

}


// =====================================
// FORGOT PASSWORD
// =====================================

const forgotPassword = document.getElementById("forgotPassword");

if (forgotPassword) {

    forgotPassword.addEventListener("click", function(event) {

        event.preventDefault();

        alert(
            "Forgot Password feature will be available in the next update."
        );

    });

}


// =====================================
// AUTH SESSION FUNCTIONS
// =====================================

// GET CURRENT LOGGED-IN USER

function getCurrentUser() {

    try {

        const user =
            sessionStorage.getItem("findjob_currentUser") ||
            localStorage.getItem("findjob_currentUser");

        return user ? JSON.parse(user) : null;

    } catch (error) {

        return null;

    }

}


// CHECK LOGIN

function isLoggedIn() {

    return getCurrentUser() !== null;

}


// CHECK USER ROLE

function checkUserRole(requiredRole) {

    const user = getCurrentUser();

    if (!user) {

        window.location.href = "../login.html";

        return false;

    }

    if (user.role !== requiredRole) {

        if (user.role === "student") {

            window.location.href = "../student/dashboard.html";

        } else if (user.role === "hr") {

            window.location.href = "../hr/dashboard.html";

        }

        return false;

    }

    return true;

}


// =====================================
// LOGOUT FUNCTION
// =====================================

function logoutUser() {

    sessionStorage.removeItem("findjob_currentUser");

    localStorage.removeItem("findjob_currentUser");

    window.location.href = "../login.html";

}


console.log("Find Job Authentication System Loaded!");
