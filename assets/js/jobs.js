
/* =========================================
   FINDJOB - JOB SEARCH JAVASCRIPT
   File: assets/js/jobs.js
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    // =====================================
    // 1. LOGIN CHECK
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
    // 2. HTML ELEMENTS
    // =====================================

    const jobsList = document.getElementById("jobsList");
    const jobResultCount = document.getElementById("jobResultCount");

    const jobSearchForm = document.getElementById("jobSearchForm");
    const jobKeyword = document.getElementById("jobKeyword");
    const jobLocation = document.getElementById("jobLocation");

    const filterCategory = document.getElementById("filterCategory");
    const filterExperience = document.getElementById("filterExperience");
    const filterSalary = document.getElementById("filterSalary");

    const clearJobFilters = document.getElementById("clearJobFilters");
    const applyFilters = document.getElementById("applyFilters");

    const sortJobs = document.getElementById("sortJobs");
    const noJobsFound = document.getElementById("noJobsFound");
    const resetSearch = document.getElementById("resetSearch");

    const mobileFilterToggle = document.getElementById("mobileFilterToggle");
    const jobsFilterSidebar = document.getElementById("jobsFilterSidebar");

    // =====================================
    // 3. STUDENT NAME
    // =====================================

    const studentNameElements = [
        "jobsStudentName",
        "topbarStudentName",
        "sidebarStudentName"
    ];

    studentNameElements.forEach(function (id) {
        const element = document.getElementById(id);

        if (element) {
            element.textContent = currentUser.name || "Student";
        }
    });

    // =====================================
    // 4. LOGOUT
    // =====================================

    const logoutButton = document.getElementById("jobsLogout");

    if (logoutButton) {
        logoutButton.addEventListener("click", function () {
            if (typeof logoutUser === "function") {
                logoutUser();
            }
        });
    }

    // =====================================
    // 5. DEMO JOB DATA
    // =====================================

    const JOB_STORAGE_KEY = "findjob_jobs";

    const demoJobs = [

        {
            id: "JOB-1001",
            title: "Frontend Developer",
            company: "TechNova Solutions",
            location: "Pune, Maharashtra",
            category: "Web Development",
            type: "Full Time",
            workMode: "Hybrid",
            experience: "Fresher",
            salary: 25000,
            description: "Work with HTML, CSS and JavaScript to build responsive and user-friendly web applications.",
            skills: ["HTML", "CSS", "JavaScript", "Responsive Design"],
            postedAt: "2026-11-25T10:00:00",
            status: "Open",
            hrId: "DEMO-HR-01"
        },

        {
            id: "JOB-1002",
            title: "Manual QA Tester",
            company: "QualityFirst Technologies",
            location: "Mumbai, Maharashtra",
            category: "Software Testing",
            type: "Full Time",
            workMode: "On-site",
            experience: "Fresher",
            salary: 20000,
            description: "Perform manual testing, prepare test cases and report software bugs.",
            skills: ["Manual Testing", "Test Cases", "Bug Reporting", "SDLC"],
            postedAt: "2026-11-24T11:00:00",
            status: "Open",
            hrId: "DEMO-HR-02"
        },

        {
            id: "JOB-1003",
            title: "Java Developer",
            company: "CodeCraft Technologies",
            location: "Bengaluru, Karnataka",
            category: "IT & Software",
            type: "Full Time",
            workMode: "Hybrid",
            experience: "0-1 Years",
            salary: 30000,
            description: "Develop and maintain Java applications with a focus on clean and efficient code.",
            skills: ["Java", "OOP", "MySQL", "JDBC"],
            postedAt: "2026-11-23T09:30:00",
            status: "Open",
            hrId: "DEMO-HR-03"
        },

        {
            id: "JOB-1004",
            title: "UI/UX Design Intern",
            company: "Pixel Studio",
            location: "Remote",
            category: "Design",
            type: "Internship",
            workMode: "Remote",
            experience: "Fresher",
            salary: 15000,
            description: "Assist the design team in creating wireframes, prototypes and user-friendly interfaces.",
            skills: ["Figma", "UI Design", "UX Research", "Prototyping"],
            postedAt: "2026-11-22T12:00:00",
            status: "Open",
            hrId: "DEMO-HR-04"
        },

        {
            id: "JOB-1005",
            title: "Data Analyst",
            company: "DataVision India",
            location: "Hyderabad, Telangana",
            category: "Data Science",
            type: "Full Time",
            workMode: "On-site",
            experience: "1-2 Years",
            salary: 40000,
            description: "Analyze business data and prepare reports to support data-driven decisions.",
            skills: ["Excel", "SQL", "Power BI", "Data Analysis"],
            postedAt: "2026-11-21T10:30:00",
            status: "Open",
            hrId: "DEMO-HR-05"
        },

        {
            id: "JOB-1006",
            title: "Digital Marketing Executive",
            company: "GrowthPoint Media",
            location: "Nanded, Maharashtra",
            category: "Digital Marketing",
            type: "Full Time",
            workMode: "On-site",
            experience: "Fresher",
            salary: 18000,
            description: "Support digital marketing campaigns, social media activities and content planning.",
            skills: ["SEO", "Social Media", "Content Marketing", "Google Analytics"],
            postedAt: "2026-11-20T10:00:00",
            status: "Open",
            hrId: "DEMO-HR-06"
        },

        {
            id: "JOB-1007",
            title: "Junior Web Developer",
            company: "WebSphere Technologies",
            location: "Remote",
            category: "Web Development",
            type: "Part Time",
            workMode: "Remote",
            experience: "0-1 Years",
            salary: 20000,
            description: "Assist in developing websites and maintaining existing web pages.",
            skills: ["HTML", "CSS", "JavaScript", "Git"],
            postedAt: "2026-11-19T09:00:00",
            status: "Open",
            hrId: "DEMO-HR-07"
        },

        {
            id: "JOB-1008",
            title: "Software Testing Intern",
            company: "NextGen Software",
            location: "Pune, Maharashtra",
            category: "Software Testing",
            type: "Internship",
            workMode: "Hybrid",
            experience: "Fresher",
            salary: 12000,
            description: "Learn software testing processes and assist in executing test scenarios.",
            skills: ["Manual Testing", "SDLC", "STLC", "Documentation"],
            postedAt: "2026-11-18T11:00:00",
            status: "Open",
            hrId: "DEMO-HR-08"
        },

        {
            id: "JOB-1009",
            title: "Business Development Associate",
            company: "BrightPath Services",
            location: "Delhi, India",
            category: "Business",
            type: "Full Time",
            workMode: "On-site",
            experience: "0-1 Years",
            salary: 22000,
            description: "Connect with potential customers and support business development activities.",
            skills: ["Communication", "Sales", "CRM", "Negotiation"],
            postedAt: "2026-11-17T10:00:00",
            status: "Open",
            hrId: "DEMO-HR-09"
        },

        {
            id: "JOB-1010",
            title: "Senior Frontend Developer",
            company: "InnovateTech",
            location: "Mumbai, Maharashtra",
            category: "Web Development",
            type: "Full Time",
            workMode: "Hybrid",
            experience: "3+ Years",
            salary: 60000,
            description: "Build scalable frontend applications and collaborate with product and design teams.",
            skills: ["React", "JavaScript", "HTML", "CSS"],
            postedAt: "2026-11-16T10:00:00",
            status: "Open",
            hrId: "DEMO-HR-10"
        }

    ];

    // =====================================
    // 6. LOCAL STORAGE
    // =====================================

    function getStoredJobs() {
        try {
            const storedJobs = JSON.parse(
                localStorage.getItem(JOB_STORAGE_KEY)
            );

            return Array.isArray(storedJobs) ? storedJobs : [];
        } catch (error) {
            return [];
        }
    }

    function saveJobs(jobs) {
        localStorage.setItem(
            JOB_STORAGE_KEY,
            JSON.stringify(jobs)
        );
    }

    let allJobs = getStoredJobs();

    // Add sample jobs only when storage is empty.
    if (allJobs.length === 0) {
        allJobs = demoJobs;
        saveJobs(allJobs);
    }

    // =====================================
    // 7. HELPER FUNCTIONS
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
            month: "short",
            year: "numeric"
        });
    }

    function getCheckedValues(name) {
        return Array.from(
            document.querySelectorAll(
                'input[name="' + name + '"]:checked'
            )
        ).map(function (input) {
            return input.value;
        });
    }

    function isJobOpen(job) {
        const status = String(job.status || "Open").toLowerCase();

        return !["closed", "inactive", "rejected", "expired"].includes(status);
    }

    // =====================================
    // 8. GET URL SEARCH PARAMETERS
    // =====================================

    const urlParams = new URLSearchParams(window.location.search);

    if (jobKeyword) {
        jobKeyword.value = urlParams.get("keyword") || "";
    }

    if (jobLocation) {
        jobLocation.value = urlParams.get("location") || "";
    }

    // =====================================
    // 9. FILTER JOBS
    // =====================================

    function filterJobs() {

        const keyword = jobKeyword
            ? jobKeyword.value.trim().toLowerCase()
            : "";

        const location = jobLocation
            ? jobLocation.value.trim().toLowerCase()
            : "";

        const category = filterCategory
            ? filterCategory.value
            : "";

        const experience = filterExperience
            ? filterExperience.value
            : "";

        const minimumSalary = filterSalary
            ? Number(filterSalary.value || 0)
            : 0;

        const selectedTypes = getCheckedValues("jobType");
        const selectedModes = getCheckedValues("workMode");

        return allJobs.filter(function (job) {

            if (!isJobOpen(job)) return false;

            const searchableText = [
                job.title,
                job.company,
                job.category,
                ...(Array.isArray(job.skills) ? job.skills : [])
            ].join(" ").toLowerCase();

            const jobLocationText = String(job.location || "").toLowerCase();

            const matchesKeyword =
                !keyword || searchableText.includes(keyword);

            const matchesLocation =
                !location || jobLocationText.includes(location);

            const matchesCategory =
                !category || job.category === category;

            const matchesType =
                selectedTypes.length === 0 ||
                selectedTypes.includes(job.type);

            const matchesMode =
                selectedModes.length === 0 ||
                selectedModes.includes(job.workMode);

            const matchesExperience =
                !experience || job.experience === experience;

            const matchesSalary =
                !minimumSalary ||
                Number(job.salary || 0) >= minimumSalary;

            return (
                matchesKeyword &&
                matchesLocation &&
                matchesCategory &&
                matchesType &&
                matchesMode &&
                matchesExperience &&
                matchesSalary
            );

        });
    }

    // =====================================
    // 10. SORT JOBS
    // =====================================

    function sortJobResults(jobs) {

        const sortValue = sortJobs ? sortJobs.value : "latest";

        const sortedJobs = [...jobs];

        if (sortValue === "salary-high") {
            sortedJobs.sort((a, b) =>
                Number(b.salary || 0) - Number(a.salary || 0)
            );
        }

        else if (sortValue === "salary-low") {
            sortedJobs.sort((a, b) =>
                Number(a.salary || 0) - Number(b.salary || 0)
            );
        }

        else {
            sortedJobs.sort((a, b) =>
                new Date(b.postedAt || 0) - new Date(a.postedAt || 0)
            );
        }

        return sortedJobs;
    }

    // =====================================
    // 11. JOB CARD HTML
    // =====================================

    function createJobCard(job) {

        const jobId = encodeURIComponent(job.id);

        const detailsLink = "job-details.html?id=" + jobId;

        const skills = Array.isArray(job.skills)
            ? job.skills
            : [];

        const skillHTML = skills.slice(0, 5).map(function (skill) {
            return `<span>${escapeHTML(skill)}</span>`;
        }).join("");

        const companyInitial = escapeHTML(
            String(job.company || "C").charAt(0).toUpperCase()
        );

        return `
            <article class="job-card">

                <div class="job-card-top">

                    <div>
                        <h3 class="job-card-title">
                            ${escapeHTML(job.title)}
                        </h3>

                        <p class="job-card-company">
                            ${escapeHTML(job.company)}
                        </p>
                    </div>

                    <div class="job-company-logo">
                        ${companyInitial}
                    </div>

                </div>

                <div class="job-card-details">

                    <span>
                        <i class="fas fa-map-marker-alt"></i>
                        ${escapeHTML(job.location)}
                    </span>

                    <span>
                        <i class="fas fa-wallet"></i>
                        ${formatSalary(job.salary)}
                    </span>

                    <span>
                        <i class="fas fa-briefcase"></i>
                        ${escapeHTML(job.experience)}
                    </span>

                    <span>
                        <i class="fas fa-clock"></i>
                        ${escapeHTML(job.type)}
                    </span>

                    <span>
                        <i class="fas fa-laptop"></i>
                        ${escapeHTML(job.workMode)}
                    </span>

                </div>

                <p class="job-card-description">
                    ${escapeHTML(job.description)}
                </p>

                <div class="job-card-tags">
                    ${skillHTML}
                </div>

                <div class="job-card-bottom">

                    <span class="job-posted-date">
                        <i class="far fa-calendar-alt"></i>
                        Posted: ${formatDate(job.postedAt)}
                    </span>

                    <div class="job-card-actions">

                        <a
                            href="${detailsLink}"
                            class="job-details-btn"
                        >
                            View Details
                        </a>

                        <a
                            href="${detailsLink}&apply=1"
                            class="job-apply-btn"
                        >
                            Apply Now
                        </a>

                    </div>

                </div>

            </article>
        `;
    }

    // =====================================
    // 12. DISPLAY JOBS
    // =====================================

    function renderJobs() {

        if (!jobsList) return;

        const filteredJobs = filterJobs();
        const sortedJobs = sortJobResults(filteredJobs);

        if (jobResultCount) {
            jobResultCount.textContent =
                sortedJobs.length + " Jobs Found";
        }

        if (sortedJobs.length === 0) {

            jobsList.innerHTML = "";

            if (noJobsFound) {
                noJobsFound.hidden = false;
            }

            return;
        }

        if (noJobsFound) {
            noJobsFound.hidden = true;
        }

        jobsList.innerHTML = sortedJobs.map(createJobCard).join("");
    }

    // =====================================
    // 13. SEARCH FORM
    // =====================================

    if (jobSearchForm) {
        jobSearchForm.addEventListener("submit", function (event) {
            event.preventDefault();
            renderJobs();
        });
    }

    // =====================================
    // 14. APPLY FILTERS
    // =====================================

    if (applyFilters) {
        applyFilters.addEventListener("click", function () {
            renderJobs();

            if (window.innerWidth <= 760 && jobsFilterSidebar) {
                jobsFilterSidebar.classList.remove("mobile-open");
            }
        });
    }

    // =====================================
    // 15. SORTING
    // =====================================

    if (sortJobs) {
        sortJobs.addEventListener("change", renderJobs);
    }

    // =====================================
    // 16. CLEAR FILTERS
    // =====================================

    function clearAllFilters() {

        if (filterCategory) filterCategory.value = "";
        if (filterExperience) filterExperience.value = "";
        if (filterSalary) filterSalary.value = "";

        document.querySelectorAll(
            'input[name="jobType"], input[name="workMode"]'
        ).forEach(function (checkbox) {
            checkbox.checked = false;
        });

        if (jobKeyword) jobKeyword.value = "";
        if (jobLocation) jobLocation.value = "";

        if (sortJobs) sortJobs.value = "latest";

        renderJobs();
    }

    if (clearJobFilters) {
        clearJobFilters.addEventListener("click", clearAllFilters);
    }

    if (resetSearch) {
        resetSearch.addEventListener("click", clearAllFilters);
    }

    // =====================================
    // 17. MOBILE FILTER
    // =====================================

    if (mobileFilterToggle && jobsFilterSidebar) {

        mobileFilterToggle.addEventListener("click", function () {

            jobsFilterSidebar.classList.toggle("mobile-open");

        });

    }

    // =====================================
    // 18. INITIAL DISPLAY
    // =====================================

    renderJobs();

});
