
/* =====================================
   FIND JOB - MAIN JAVASCRIPT
===================================== */

// MOBILE NAVBAR TOGGLE

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

if (menuToggle && navLinks) {

    menuToggle.addEventListener("click", function () {

        navLinks.classList.toggle("show");

        const icon = menuToggle.querySelector("i");

        if (navLinks.classList.contains("show")) {
            icon.classList.remove("fa-bars");
            icon.classList.add("fa-xmark");
        } else {
            icon.classList.remove("fa-xmark");
            icon.classList.add("fa-bars");
        }

    });

}


// CLOSE MOBILE MENU AFTER CLICK

if (navLinks) {

    const links = navLinks.querySelectorAll("a");

    links.forEach(function (link) {

        link.addEventListener("click", function () {

            navLinks.classList.remove("show");

            if (menuToggle) {
                const icon = menuToggle.querySelector("i");

                icon.classList.remove("fa-xmark");
                icon.classList.add("fa-bars");
            }

        });

    });

}


// HOMEPAGE JOB SEARCH

const homeSearch = document.getElementById("homeSearch");

if (homeSearch) {

    homeSearch.addEventListener("submit", function (event) {

        event.preventDefault();

        const keyword = document
            .getElementById("searchKeyword")
            .value.trim();

        const location = document
            .getElementById("searchLocation")
            .value.trim();

        if (keyword === "" && location === "") {

            alert("Please enter a job title, skill or location.");

            return;
        }

        const params = new URLSearchParams();

        if (keyword) {
            params.set("keyword", keyword);
        }

        if (location) {
            params.set("location", location);
        }

        window.location.href =
            "student/jobs.html?" + params.toString();

    });

}


// CURRENT YEAR IN FOOTER

const footerYear = document.querySelector(".footer-bottom p");

if (footerYear) {
    footerYear.textContent =
        "© " + new Date().getFullYear() +
        " Find Job. All Rights Reserved.";
}


// SEARCH INPUT KEYBOARD SUPPORT

const searchInputs = document.querySelectorAll(
    "#searchKeyword, #searchLocation"
);

searchInputs.forEach(function (input) {

    input.addEventListener("keydown", function (event) {

        if (event.key === "Enter") {

            event.preventDefault();

            if (homeSearch) {
                homeSearch.requestSubmit();
            }

        }

    });

});


console.log("Find Job Homepage Loaded Successfully!");
