const surveyForm = document.getElementById("surveyForm");
const surveyNotice = document.getElementById("surveyNotice");
const submitSurvey = document.getElementById("submitSurvey");

if (window.location.hostname.endsWith("github.io")) {
    submitSurvey.disabled = true;
    surveyNotice.textContent = "Щоб анкета зберігала відповіді, запусти start_server.bat на комп'ютері та відкрий http://localhost:3000/survey.html.";
}

surveyForm.addEventListener("submit", function (event) {
    if (!surveyForm.checkValidity()) {
        event.preventDefault();
        surveyNotice.textContent = "Заповни всі поля перед надсиланням.";
    }
});
