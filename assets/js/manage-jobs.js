
/* =========================================
   FINDJOB - MANAGE JOBS
   File: assets/js/manage-jobs.js
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    // HR AUTHENTICATION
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

    // STORAGE KEYS
    const JOBS_KEY = "findjob_jobs";
    const APPLICATIONS_KEY = "findjob_applications";

    // ELEMENTS
    const jobsContainer = document.getElementById("manageJobsList");
    const searchInput = document.getElementById("manageJobSearch");
    const statusFilter = document.getElementById("manageJobStatus");

    const totalJobsElement = document.getElementById("manageTotalJobs");
    const openJobsElement = document.getElementById("manageOpenJobs");
    const closedJobsElement = document.getElementById("manageClosedJobs");

    const hrNameElement = document.getElementById("manageHRName");
    const footerYear = document.getElementById("manageJobsYear");

    const editModal = document.getElementById("editJobModal");
    const editForm = document.getElementById("editJobForm");

    // CURRENT HR DETAILS
    const hrIdentifier = String(
        currentUser.id || currentUser.email || ""
    ).toLowerCase();

    if (hrNameElement) {
        hrNameElement.textContent = currentUser.name || "HR";
    }

    if (footerYear) {
        footerYear.textContent = new Date().getFullYear();
    }

    // SAFE HTML
    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, function (char) {
            const entities = {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            };

            return entities[char];
        });
    }

    // READ STORAGE
    function getData(key) {
        try {
            const data = JSON.parse(localStorage.getItem(key) || "[]");
            return Array.isArray(data) ? data : [];
        } catch (error) {
            console.error("Storage read error:", error);
            return [];
        }
    }

    // SAVE STORAGE
    function saveData(key, data) {
        localStorage.setItem(key, JSON.stringify(data));
    }

    // CHECK JOB OWNERSHIP
    function isMyJob(job) {
        return Boolean(hrIdentifier) &&
            String(job.hrId || "").toLowerCase() === hrIdentifier;
    }

    // GET HR JOBS
    function getMyJobs() {
        return getData(JOBS_KEY).filter(isMyJob);
    }

    // APPLICATION COUNT
    function getApplicationCount(jobId) {
        return getData(APPLICATIONS_KEY).filter(function (application) {
            return String(application.jobId) === String(jobId);
        }).length;
    }

    // DATE FORMAT
    function formatDate(value) {
        if (!value) return "Not specified";

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return "Not specified";
        }

        return date.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    }

    // UPDATE STATISTICS
    function updateStatistics() {

        const jobs = getMyJobs();

        const openJobs = jobs.filter(function (job) {
            return String(job.status || "Open").toLowerCase() === "open";
        });

        const closedJobs = jobs.filter(function (job) {
            return String(job.status || "Open").toLowerCase() === "closed";
        });

        if (totalJobsElement) {
            totalJobsElement.textContent = jobs.length;
        }

        if (openJobsElement) {
            openJobsElement.textContent = openJobs.length;
        }

        if (closedJobsElement) {
            closedJobsElement.textContent = closedJobs.length;
        }
    }

    // RENDER JOBS
    function renderJobs() {

        if (!jobsContainer) return;

        const searchTerm = searchInput
            ? searchInput.value.trim().toLowerCase()
            : "";

        const selectedStatus = statusFilter
            ? statusFilter.value
            : "all";

        let jobs = getMyJobs();

        // SEARCH FILTER
        jobs = jobs.filter(function (job) {

            const title = String(job.title || "").toLowerCase();
            const location = String(job.location || "").toLowerCase();
            const category = String(job.category || "").toLowerCase();

            return title.includes(searchTerm) ||
                location.includes(searchTerm) ||
                category.includes(searchTerm);
        });

        // STATUS FILTER
        if (selectedStatus !== "all") {
            jobs = jobs.filter(function (job) {
                return String(job.status || "Open").toLowerCase() === selectedStatus;
            });
        }

        // SORT LATEST FIRST
        jobs.sort(function (a, b) {
            return new Date(b.postedAt || 0) -
                new Date(a.postedAt || 0);
        });

        if (jobs.length === 0) {

            jobsContainer.innerHTML = `
                <div class="empty-jobs">
                    <h3>No Jobs Found</h3>
                    <p>No jobs match your search or filter.</p>
                    <a href="post-job.html">Post a New Job</a>
                </div>
            `;

            return;
        }

        jobsContainer.innerHTML = jobs.map(function (job) {

            const status = String(job.status || "Open").toLowerCase();

            let statusClass = "other";

            if (status === "open") statusClass = "open";
            if (status === "closed") statusClass = "closed";

            const applicationCount = getApplicationCount(job.id);

            return `
                <article class="manage-job-item">

                    <div class="manage-job-info">

                        <h3>${escapeHTML(job.title || "Untitled Job")}</h3>

                        <div class="manage-job-company">
                            ${escapeHTML(job.company || currentUser.company || "Company")}
                        </div>

                        <div class="manage-job-meta">
                            <span>📍 ${escapeHTML(job.location || "Not specified")}</span>
                            <span>💼 ${escapeHTML(job.type || "Not specified")}</span>
                            <span>🏠 ${escapeHTML(job.workMode || "Not specified")}</span>
                        </div>

                        <div class="manage-job-bottom">

                            <span class="job-status ${statusClass}">
                                ${escapeHTML(job.status || "Open")}
                            </span>

                            <span>Applications: ${applicationCount}</span>

                            <span>Posted: ${escapeHTML(formatDate(job.postedAt))}</span>

                            <span>Deadline: ${escapeHTML(formatDate(job.deadline))}</span>

                        </div>

                    </div>

                    <div class="manage-job-actions">

                        <button type="button"
                            class="edit-job-btn"
                            data-action="edit"
                            data-id="${escapeHTML(job.id)}">
                            Edit
                        </button>

                        <button type="button"
                            class="toggle-job-btn"
                            data-action="toggle"
                            data-id="${escapeHTML(job.id)}">
                            ${status === "open" ? "Close Job" : "Reopen Job"}
                        </button>

                        <a href="applications.html?jobId=${encodeURIComponent(job.id)}"
                           class="view-applications-btn">
                            Applications
                        </a>

                        <button type="button"
                            class="delete-job-btn"
                            data-action="delete"
                            data-id="${escapeHTML(job.id)}">
                            Delete
                        </button>

                    </div>

                </article>
            `;

        }).join("");
    }

    // FIND OWNED JOB BY ID
    function findMyJob(jobId) {
        return getMyJobs().find(function (job) {
            return String(job.id) === String(jobId);
        });
    }

    // EDIT MODAL
    function openEditModal(jobId) {

        const job = findMyJob(jobId);

        if (!job || !editModal) return;

        document.getElementById("editJobId").value = job.id;
        document.getElementById("editJobTitle").value = job.title || "";
        document.getElementById("editJobCategory").value = job.category || "";
        document.getElementById("editJobLocation").value = job.location || "";
        document.getElementById("editJobType").value = job.type || "Full Time";
        document.getElementById("editWorkMode").value = job.workMode || "Work From Office";
        document.getElementById("editExperience").value = job.experience || "";
        document.getElementById("editSalary").value = job.salary || "";
        document.getElementById("editVacancies").value = job.vacancies || 1;
        document.getElementById("editDeadline").value = job.deadline || "";
        document.getElementById("editDescription").value = job.description || "";
        document.getElementById("editResponsibilities").value = job.responsibilities || "";
        document.getElementById("editRequirements").value = job.requirements || "";

        document.getElementById("editSkills").value =
            Array.isArray(job.skills)
                ? job.skills.join(", ")
                : (job.skills || "");

        editModal.classList.add("active");
    }

    // CLOSE MODAL
    function closeEditModal() {
        if (editModal) {
            editModal.classList.remove("active");
        }
    }

    const closeButton = document.getElementById("closeEditModal");
    const cancelButton = document.getElementById("cancelEditJob");

    if (closeButton) {
        closeButton.addEventListener("click", closeEditModal);
    }

    if (cancelButton) {
        cancelButton.addEventListener("click", closeEditModal);
    }

    if (editModal) {
        editModal.addEventListener("click", function (event) {
            if (event.target === editModal) {
                closeEditModal();
            }
        });
    }

    // SAVE EDITED JOB
    if (editForm) {

        editForm.addEventListener("submit", function (event) {

            event.preventDefault();

            const jobId = document.getElementById("editJobId").value;

            const title = document.getElementById("editJobTitle").value.trim();
            const category = document.getElementById("editJobCategory").value.trim();
            const location = document.getElementById("editJobLocation").value.trim();
            const type = document.getElementById("editJobType").value;
            const workMode = document.getElementById("editWorkMode").value;
            const experience = document.getElementById("editExperience").value.trim();
            const salary = document.getElementById("editSalary").value.trim();
            const vacancies = Number(document.getElementById("editVacancies").value);
            const deadline = document.getElementById("editDeadline").value;
            const description = document.getElementById("editDescription").value.trim();
            const responsibilities = document.getElementById("editResponsibilities").value.trim();
            const requirements = document.getElementById("editRequirements").value.trim();

            const skills = document.getElementById("editSkills").value
                .split(",")
                .map(function (skill) {
                    return skill.trim();
                })
                .filter(Boolean);

            if (
                !title || !category || !location ||
                !type || !workMode || !experience ||
                !salary || !description || skills.length === 0
            ) {
                alert("Please fill all required job details.");
                return;
            }

            if (!Number.isInteger(vacancies) || vacancies < 1) {
                alert("Please enter a valid number of vacancies.");
                return;
            }

            if (deadline && deadline < new Date().toLocaleDateString("en-CA")) {
                alert("Application deadline cannot be in the past.");
                return;
            }

            const allJobs = getData(JOBS_KEY);

            const index = allJobs.findIndex(function (job) {
                return String(job.id) === String(jobId) && isMyJob(job);
            });

            if (index === -1) {
                alert("Job not found or you do not have permission to edit it.");
                return;
            }

            allJobs[index] = {
                ...allJobs[index],
                title: title,
                category: category,
                location: location,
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
                updatedAt: new Date().toISOString()
            };

            try {
                saveData(JOBS_KEY, allJobs);

                closeEditModal();
                updateStatistics();
                renderJobs();

                alert("Job details updated successfully.");

            } catch (error) {
                console.error("Update error:", error);
                alert("Unable to update job. Please try again.");
            }

        });

    }

    // TOGGLE JOB STATUS
    function toggleJobStatus(jobId) {

        const allJobs = getData(JOBS_KEY);

        const index = allJobs.findIndex(function (job) {
            return String(job.id) === String(jobId) && isMyJob(job);
        });

        if (index === -1) {
            alert("Job not found.");
            return;
        }

        const currentStatus = String(allJobs[index].status || "Open").toLowerCase();

        const newStatus = currentStatus === "open" ? "Closed" : "Open";

        const confirmation = confirm(
            "Are you sure you want to " +
            (newStatus === "Closed" ? "close" : "reopen") +
            " this job?"
        );

        if (!confirmation) return;

        allJobs[index].status = newStatus;

        try {
            saveData(JOBS_KEY, allJobs);

            updateStatistics();
            renderJobs();

        } catch (error) {
            console.error("Status update error:", error);
            alert("Unable to update job status.");
        }
    }

    // DELETE JOB
    function deleteJob(jobId) {

        const job = findMyJob(jobId);

        if (!job) {
            alert("Job not found.");
            return;
        }

        const confirmation = confirm(
            "Are you sure you want to delete '" +
            job.title +
            "'?\n\nThis action cannot be undone."
        );

        if (!confirmation) return;

        const allJobs = getData(JOBS_KEY);

        const updatedJobs = allJobs.filter(function (item) {
            return !(
                String(item.id) === String(jobId) &&
                isMyJob(item)
            );
        });

        try {
            saveData(JOBS_KEY, updatedJobs);

            updateStatistics();
            renderJobs();

            alert("Job deleted successfully.");

        } catch (error) {
            console.error("Delete error:", error);
            alert("Unable to delete job.");
        }
    }

    // JOB ACTIONS
    if (jobsContainer) {

        jobsContainer.addEventListener("click", function (event) {

            const button = event.target.closest("[data-action]");

            if (!button) return;

            const action = button.dataset.action;
            const jobId = button.dataset.id;

            if (action === "edit") {
                openEditModal(jobId);
            }

            if (action === "toggle") {
                toggleJobStatus(jobId);
            }

            if (action === "delete") {
                deleteJob(jobId);
            }

        });

    }

    // SEARCH
    if (searchInput) {
        searchInput.addEventListener("input", renderJobs);
    }

    // FILTER
    if (statusFilter) {
        statusFilter.addEventListener("change", renderJobs);
    }

    // LOGOUT
    const logoutButton = document.getElementById("manageJobsLogout");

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

    // INITIALIZE
    updateStatistics();
    renderJobs();

});
