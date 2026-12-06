
document.addEventListener("DOMContentLoaded", () => {

    // HR login check
    if (typeof checkUserRole === "function") {
        if (!checkUserRole("hr")) return;
    }

    const currentUser =
        typeof getCurrentUser === "function" ? getCurrentUser() : null;

    if (!currentUser) {
        window.location.href = "../login.html";
        return;
    }

    const form = document.getElementById("hrProfileForm");
    const message = document.getElementById("hrProfileMessage");

    const users = JSON.parse(
        localStorage.getItem("findjob_users") || "[]"
    );

    const hrIdentifier = String(
        currentUser.id || currentUser.email || ""
    ).trim().toLowerCase();

    function getHRIndex() {
        return users.findIndex(user => {
            const userIdentifier = String(
                user.id || user.email || ""
            ).trim().toLowerCase();

            return userIdentifier === hrIdentifier &&
                   String(user.role).toLowerCase() === "hr";
        });
    }

    let hrIndex = getHRIndex();

    if (hrIndex === -1) {
        alert("HR account not found. Please login again.");
        if (typeof logoutUser === "function") {
            logoutUser();
        } else {
            window.location.href = "../login.html";
        }
        return;
    }

    let hrUser = users[hrIndex];

    // Set input value safely
    function setValue(id, value) {
        const element = document.getElementById(id);
        if (element) element.value = value || "";
    }

    // Update profile preview
    function updatePreview() {
        const name = document.getElementById("hrName").value.trim();
        const email = document.getElementById("hrEmail").value.trim();
        const company = document.getElementById("hrCompany").value.trim();

        document.getElementById("hrProfileDisplayName").textContent =
            name || "HR Name";

        document.getElementById("hrProfileDisplayEmail").textContent =
            email || "Email not available";

        document.getElementById("hrProfileDisplayCompany").textContent =
            company || "Company not added";

        document.getElementById("hrProfileAvatar").textContent =
            name ? name.charAt(0).toUpperCase() : "H";

        document.getElementById("hrProfileHeaderName").textContent =
            name || "HR";
    }

    // Load existing HR profile
    function loadProfile() {
        setValue("hrName", hrUser.name);
        setValue("hrEmail", hrUser.email);
        setValue("hrPhone", hrUser.phone);
        setValue("hrCompany", hrUser.company);
        setValue("hrDesignation", hrUser.designation);
        setValue("hrLocation", hrUser.location);
        setValue("hrWebsite", hrUser.website);
        setValue("hrLinkedIn", hrUser.linkedin);
        setValue("hrAbout", hrUser.about);

        updatePreview();
    }

    // Display message
    function showMessage(text, type = "success") {
        message.textContent = text;
        message.style.display = "block";
        message.style.color =
            type === "error" ? "#b91c1c" : "#166534";

        message.style.background =
            type === "error" ? "#fee2e2" : "#dcfce7";

        message.style.padding = "12px";
        message.style.borderRadius = "8px";
    }

    // Update preview while typing
    [
        "hrName",
        "hrEmail",
        "hrCompany"
    ].forEach(id => {
        document.getElementById(id).addEventListener("input", updatePreview);
    });

    // Save profile
    form.addEventListener("submit", event => {
        event.preventDefault();

        const name = document.getElementById("hrName").value.trim();
        const phone = document.getElementById("hrPhone").value.trim();
        const company = document.getElementById("hrCompany").value.trim();

        const designation =
            document.getElementById("hrDesignation").value.trim();

        const location =
            document.getElementById("hrLocation").value.trim();

        const website =
            document.getElementById("hrWebsite").value.trim();

        const linkedin =
            document.getElementById("hrLinkedIn").value.trim();

        const about =
            document.getElementById("hrAbout").value.trim();

        if (!name || !phone || !company) {
            showMessage("Please fill all required fields.", "error");
            return;
        }

        if (!/^[6-9]\d{9}$/.test(phone)) {
            showMessage(
                "Please enter a valid 10 digit mobile number.",
                "error"
            );
            return;
        }

        // Validate optional website URLs
        for (const [fieldName, value] of [
            ["Company Website", website],
            ["LinkedIn Profile", linkedin]
        ]) {
            if (value) {
                try {
                    const parsedURL = new URL(value);

                    if (!["http:", "https:"].includes(parsedURL.protocol)) {
                        throw new Error("Invalid URL");
                    }
                } catch {
                    showMessage(
                        "Please enter a valid " + fieldName + " URL.",
                        "error"
                    );
                    return;
                }
            }
        }

        const updatedUser = {
            ...hrUser,
            name,
            phone,
            company,
            designation,
            location,
            website,
            linkedin,
            about,
            updatedAt: new Date().toISOString()
        };

        // Update users array
        users[hrIndex] = updatedUser;

        localStorage.setItem(
            "findjob_users",
            JSON.stringify(users)
        );

        // Update current login session
        const localSession = localStorage.getItem("findjob_currentUser");
        const sessionSession = sessionStorage.getItem("findjob_currentUser");

        if (localSession) {
            localStorage.setItem(
                "findjob_currentUser",
                JSON.stringify(updatedUser)
            );
        }

        if (sessionSession) {
            sessionStorage.setItem(
                "findjob_currentUser",
                JSON.stringify(updatedUser)
            );
        }

        hrUser = updatedUser;

        updatePreview();
        showMessage("Profile updated successfully!");

    });

    // Reset button reloads saved profile values
    document.getElementById("hrProfileReset").addEventListener("click", () => {
        setTimeout(() => {
            loadProfile();
            message.style.display = "none";
        }, 0);
    });

    // Logout
    document.getElementById("hrProfileLogout").addEventListener("click", () => {
        if (typeof logoutUser === "function") {
            logoutUser();
        } else {
            localStorage.removeItem("findjob_currentUser");
            sessionStorage.removeItem("findjob_currentUser");
            window.location.href = "../login.html";
        }
    });

    // Footer year
    document.getElementById("hrProfileYear").textContent =
        new Date().getFullYear();

    // Initial load
    loadProfile();

});
