const http = require("http");
const fs = require("fs");
const path = require("path");

const siteFolder = __dirname;
const surveyFolder = path.join(siteFolder, "survey");
const port = Number(process.env.PORT) || 3000;

const contentTypes = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8"
};

function sendText(response, statusCode, message) {
    response.writeHead(statusCode, { "Content-Type": "text/html; charset=utf-8" });
    response.end(`<!DOCTYPE html><html lang="uk"><meta charset="UTF-8"><title>Classic Garage</title><body><p>${message}</p><p><a href="/survey.html">Повернутися до анкети</a></p></body></html>`);
}

function createFileName(date) {
    const twoDigits = (number) => String(number).padStart(2, "0");
    const datePart = `${date.getFullYear()}-${twoDigits(date.getMonth() + 1)}-${twoDigits(date.getDate())}`;
    const timePart = `${twoDigits(date.getHours())}-${twoDigits(date.getMinutes())}-${twoDigits(date.getSeconds())}`;
    return `survey_${datePart}_${timePart}_${date.getMilliseconds()}.json`;
}

function saveSurvey(request, response) {
    let body = "";

    request.on("data", (chunk) => {
        body += chunk.toString();
        if (body.length > 20000) {
            sendText(response, 413, "Форма завелика. Скороти текст відповіді та спробуй ще раз.");
            request.destroy();
        }
    });

    request.on("end", () => {
        if (response.writableEnded) {
            return;
        }

        const formData = new URLSearchParams(body);
        const name = (formData.get("respondentName") || "").trim();
        const email = (formData.get("respondentEmail") || "").trim();
        const culture = formData.get("culture") || "";
        const car = formData.get("car") || "";
        const newSection = formData.get("newSection") || "";
        const comment = (formData.get("comment") || "").trim();

        if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !culture || !car || !newSection || !comment) {
            sendText(response, 400, "Перевір заповнення полів анкети й спробуй ще раз.");
            return;
        }

        const submittedAt = new Date();
        const record = {
            submittedAt: submittedAt.toISOString(),
            respondentName: name,
            respondentEmail: email,
            answers: { culture, car, newSection, comment }
        };

        fs.mkdirSync(surveyFolder, { recursive: true });
        const fileName = createFileName(submittedAt);
        fs.writeFileSync(path.join(surveyFolder, fileName), JSON.stringify(record, null, 2), "utf8");

        const displayTime = new Intl.DateTimeFormat("uk-UA", {
            dateStyle: "long",
            timeStyle: "medium"
        }).format(submittedAt);

        response.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
        response.end(`<!DOCTYPE html>
<html lang="uk"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>Відповідь збережено — Classic Garage</title><link rel="stylesheet" href="/style.css?v=5"></head>
<body><h1 id="page-title">Дякуємо за відповідь!</h1><main class="page-content"><section class="survey-card"><h2>Анкету збережено</h2><p>Дата й час заповнення: <strong>${displayTime}</strong>.</p><p>Дякуємо, що допомагаєш розвивати Classic Garage.</p><p><a href="/index.html">Повернутися на головну</a> · <a href="/survey.html">Заповнити ще раз</a></p></section></main></body></html>`);
    });
}

const server = http.createServer((request, response) => {
    const requestUrl = new URL(request.url, `http://${request.headers.host || "localhost"}`);

    if (request.method === "POST" && requestUrl.pathname === "/survey") {
        saveSurvey(request, response);
        return;
    }

    if (request.method !== "GET" && request.method !== "HEAD") {
        response.writeHead(405, { "Allow": "GET, HEAD, POST" });
        response.end("Method not allowed");
        return;
    }

    let requestedPath;
    try {
        requestedPath = decodeURIComponent(requestUrl.pathname);
    } catch {
        response.writeHead(400);
        response.end("Bad request");
        return;
    }

    const relativePath = requestedPath === "/" ? "index.html" : requestedPath.slice(1);
    const filePath = path.normalize(path.join(siteFolder, relativePath));
    const surveyPath = path.resolve(surveyFolder) + path.sep;

    if (!filePath.startsWith(siteFolder + path.sep) || filePath.startsWith(surveyPath)) {
        response.writeHead(404);
        response.end("Not found");
        return;
    }

    fs.readFile(filePath, (error, fileContents) => {
        if (error) {
            response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
            response.end("Файл не знайдено.");
            return;
        }

        const extension = path.extname(filePath).toLowerCase();
        response.writeHead(200, { "Content-Type": contentTypes[extension] || "application/octet-stream" });
        response.end(request.method === "HEAD" ? undefined : fileContents);
    });
});

server.listen(port, "127.0.0.1", () => {
    console.log(`Classic Garage запущено: http://localhost:${port}`);
    console.log("Щоб зупинити сервер, натисни Ctrl+C у цьому вікні.");
});
