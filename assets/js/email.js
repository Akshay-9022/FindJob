
/* =========================================
   FINDJOB - EMAIL UTILITY
   HR -> STUDENT EMAIL NOTIFICATIONS
   File: assets/js/email.js

   NOTE:
   This opens a pre-filled email draft.
   It does not send emails automatically.
========================================= */

window.FindJobEmail = {

    // COMMON EMAIL FUNCTION
    send: function (options = {}) {

        const to = String(options.to || "").trim();
        const subject = String(options.subject || "FindJob Notification");
        const body = String(options.body || "");

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!to || !emailPattern.test(to)) {
            alert("Valid recipient email address is not available.");
            return false;
        }

        const mailtoURL =
            "mailto:" + to +
            "?subject=" + encodeURIComponent(subject) +
            "&body=" + encodeURIComponent(body);

        window.location.href = mailtoURL;

        return true;
    },

    // HR -> STUDENT APPLICATION STATUS EMAIL
    applicationStatus: function (application, status, remarks = "") {

        if (!application) return false;

        const studentName = application.studentName || "Student";
        const jobTitle = application.jobTitle || "Job";
        const company = application.company || "Company";

        const subject = "FindJob - Application Status Update";

        let body =
            "Dear " + studentName + ",\n\n" +
            "Your job application status has been updated.\n\n" +
            "APPLICATION DETAILS\n" +
            "----------------------------------------\n" +
            "Job Title: " + jobTitle + "\n" +
            "Company: " + company + "\n" +
            "Application ID: " + (application.id || "N/A") + "\n" +
            "Application Status: " + status + "\n";

        if (remarks) {
            body += "\nHR Remarks: " + remarks + "\n";
        }

        body +=
            "\nThank you for using FindJob.\n\n" +
            "Regards,\n" +
            "HR Team\n" +
            company;

        return this.send({
            to: application.studentEmail,
            subject: subject,
            body: body
        });
    },

    // HR -> STUDENT INTERVIEW SCHEDULE EMAIL
    interviewScheduled: function (interview) {

        if (!interview) return false;

        const studentName = interview.studentName || "Student";
        const jobTitle = interview.jobTitle || "Job";
        const company = interview.company || "Company";

        const hrName = interview.hrName || "HR Team";
        const hrEmail = interview.hrEmail || "";

        const mode = interview.mode || "Not specified";

        const subject =
            "Interview Scheduled - " + jobTitle + " | " + company;

        let body =
            "Dear " + studentName + ",\n\n" +

            "Congratulations!\n\n" +

            "We are pleased to inform you that your interview has been scheduled. Please find your interview details below.\n\n" +

            "INTERVIEW CONFIRMATION\n" +
            "========================================\n\n" +

            "Candidate Name: " + studentName + "\n" +
            "Job Title: " + jobTitle + "\n" +
            "Company: " + company + "\n" +
            "Application ID: " + (interview.applicationId || "N/A") + "\n\n" +

            "INTERVIEW DETAILS\n" +
            "----------------------------------------\n" +
            "Interview Date: " + (interview.date || "Not provided") + "\n" +
            "Interview Time: " + (interview.time || "Not provided") + "\n" +
            "Interview Mode: " + mode + "\n";

        if (mode === "Online") {
            body +=
                "Meeting Link: " +
                (interview.meetingLink || "Please contact HR") +
                "\n";
        }

        if (mode === "Offline") {
            body +=
                "Interview Location: " +
                (interview.location || "Please contact HR") +
                "\n";
        }

        if (mode === "Phone") {
            body +=
                "Interview Type: Phone Interview\n";
        }

        body +=
            "\nIMPORTANT INSTRUCTIONS\n" +
            "----------------------------------------\n" +
            (
                interview.message ||
                "Please keep your resume and required documents ready."
            ) +

            "\n\nPlease be prepared and join or arrive 10-15 minutes before your scheduled interview time.\n\n" +

            "If you have any questions or need assistance, please contact the HR representative below.\n\n" +

            "HR CONTACT DETAILS\n" +
            "----------------------------------------\n" +
            "HR Name: " + hrName + "\n" +
            "Company: " + company + "\n" +
            "HR Email: " + (hrEmail || "Not provided") + "\n\n" +

            "We wish you all the best for your interview!\n\n" +

            "Regards,\n" +
            hrName + "\n" +
            "HR Team - " + company + "\n\n" +

            "This interview was scheduled through FindJob.";

        return this.send({
            to: interview.studentEmail,
            subject: subject,
            body: body
        });
    }

};
