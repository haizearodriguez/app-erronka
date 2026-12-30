const ALLOWED_ORIGINS = [
  "https://haizearodriguez.github.io",
  "http://localhost:4200",
  "http://127.0.0.1:4200",
];

function corsHeaders(request) {
  const origin = request.headers.get("Origin") || "";
  return {
    "Access-Control-Allow-Origin": ALLOWED_ORIGINS.includes(origin)
      ? origin
      : "https://haizearodriguez.github.io",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    Vary: "Origin",
  };
}

function json(data, status, headers) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...headers,
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const cors = corsHeaders(request);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: cors });
    }

    if (url.pathname === "/" && request.method === "GET") {
      return json(
        { app: "ERRONKA AI API", status: "online", version: "2.1-groq-table" },
        200,
        cors,
      );
    }

    if (url.pathname === "/api/health" && request.method === "GET") {
      return json(
        { status: "ok", service: "erronka-ai-api", provider: "groq" },
        200,
        cors,
      );
    }

    if (url.pathname !== "/api/challenge") {
      return json({ error: "Ruta no encontrada" }, 404, cors);
    }

    if (request.method !== "POST") {
      return json({ error: "Método no permitido" }, 405, cors);
    }

    if (!env.GROQ_API_KEY) {
      return json(
        { error: "El servicio de IA no está configurado: falta GROQ_API_KEY" },
        503,
        cors,
      );
    }

    let body;
    try {
      const raw = await request.text();
      if (raw.length > 20000) {
        return json({ error: "Solicitud demasiado grande" }, 413, cors);
      }
      body = JSON.parse(raw);
    } catch {
      return json({ error: "JSON no válido" }, 400, cors);
    }

    const language =
      body?.language === "eu" ? "eu" : body?.language === "es" ? "es" : null;
    const grade = Number(body?.grade);
    const areas = ["lectura", "matematicas", "ciencias"];
    const area = areas.includes(body?.area) ? body.area : null;

    if (!language || !Number.isInteger(grade) || grade < 1 || grade > 4 || !area) {
      return json({ error: "Parámetros no válidos" }, 400, cors);
    }

    const progress = Array.isArray(body.progress)
      ? body.progress.slice(0, 3).map((item) => ({
          area: String(item?.area || "").slice(0, 80),
          correct: Math.max(0, Math.min(500, Number(item?.correct) || 0)),
          answered: Math.max(0, Math.min(500, Number(item?.answered) || 0)),
          percent: item?.percent === null
            ? null
            : Math.max(0, Math.min(100, Number(item?.percent) || 0)),
        }))
      : [];

    const adventures = Array.isArray(body.adventures)
      ? body.adventures.slice(0, 4).map((item) => ({
          id: String(item?.id || "").slice(0, 30),
          answered: Math.max(0, Math.min(12, Number(item?.answered) || 0)),
        }))
      : [];

    const history = Array.isArray(body.history)
      ? body.history.slice(-30).map((item) => ({
          adventure: String(item?.adventure || "").slice(0, 40),
          question: String(item?.question || "").slice(0, 500),
          selectedAnswer: String(item?.selectedAnswer || "").slice(0, 300),
          correctAnswer: String(item?.correctAnswer || "").slice(0, 300),
          isCorrect: item?.isCorrect === true,
        })).filter((item) => item.question && item.selectedAnswer && item.correctAnswer)
      : [];

    const languageName = language === "eu" ? "Basque (Euskara)" : "Spanish (Castilian)";
    const areaNames = {
      lectura: language === "eu" ? "irakurmena" : "lectura",
      matematicas: language === "eu" ? "matematika" : "matemáticas",
      ciencias: language === "eu" ? "zientziak" : "ciencias",
    };

    const selectedProgress = progress.filter((item) => {
      const value = item.area.toLowerCase();
      return value.includes(area) ||
        (area === "matematicas" && value.includes("matem")) ||
        (area === "lectura" && value.includes("lect")) ||
        (area === "ciencias" && value.includes("cien"));
    });

    const instructions = `You create one original educational multiple-choice challenge for ERRONKA, a data-literacy learning app for secondary-school students.

Write every student-facing field in ${languageName}.
Adapt vocabulary and reasoning to grade ${grade} of ESO/DBH.

The challenge MUST focus exclusively on this competence: ${areaNames[area]}.
Do not generate a challenge for another competence.

Use this student's progress information to adapt the challenge:
${JSON.stringify(selectedProgress)}

Here is the student's recent answer history for the selected competence:
${JSON.stringify(history)}

Analyze the history carefully:
- Identify the skills and reasoning patterns behind incorrect answers.
- Use correct answers to identify skills the student already handles well.
- Create a NEW challenge that reinforces the most relevant difficulty.
- Do not copy or repeat any question from the history.

If there is little or no previous data, create an accessible introductory challenge.
Use a realistic civic/open-data context (public services, air quality, traffic, youth/culture).
Do not invent claims about real datasets: provide all numbers needed inside the context.

The context field must be student-friendly. If it contains several data values or categories, format them as a Markdown table inside the context string. The table MUST have a header row, a separator row made of hyphens, and one data row per record, using | between columns. Example:
| Category | Value |
| --- | ---: |
| Example A | 12 |
| Example B | 18 |
Do not put a table inside a single unbroken line. Use a newline before and after each table row. If a table is not useful, use a short plain-language paragraph instead.

Ask one clear question requiring reasoning, not trivia.
Provide exactly four distinct answer options, with one correct answer.
Provide a concise explanation and a useful hint.
Do not request or include personal data.

Return a valid JSON object with these keys:
title, context, question, options, answerIndex, explanation, hint.
The options value must be an array of exactly 4 strings.
answerIndex must be an integer from 0 to 3.
Return JSON only, without Markdown code fences.`;

    const input = `Generate one challenge as valid json only. Do not include markdown code fences.
Student grade: ${grade}
Selected competence: ${area}
Adventure progress: ${JSON.stringify(adventures)}
Progress summary: ${JSON.stringify(selectedProgress)}
Recent answer history: ${JSON.stringify(history)}`;

    try {
      const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${env.GROQ_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: env.GROQ_MODEL || "openai/gpt-oss-120b",
          messages: [
            { role: "system", content: instructions },
            { role: "user", content: input },
          ],
          response_format: { type: "json_object" },
          max_tokens: 1200,
          temperature: 0.7,
        }),
      });

      const payload = await response.json();
      if (!response.ok) {
        console.error("Groq API error", { status: response.status, error: payload?.error });
        return json({
          error: "No se ha podido generar el reto con IA",
          detail: payload?.error?.message || payload?.error?.error?.message || "Error desconocido de Groq",
        }, 502, cors);
      }

      const outputText = payload?.choices?.[0]?.message?.content;
      if (!outputText) {
        console.error("Groq returned no content", { finish_reason: payload?.choices?.[0]?.finish_reason });
        return json({ error: "La IA no ha devuelto un reto válido" }, 502, cors);
      }

      let challenge;
      try {
        challenge = JSON.parse(outputText);
      } catch {
        console.error("Invalid JSON returned by Groq");
        return json({ error: "La IA ha devuelto un formato JSON no válido" }, 502, cors);
      }

      if (
        typeof challenge.title !== "string" ||
        typeof challenge.context !== "string" ||
        typeof challenge.question !== "string" ||
        !Array.isArray(challenge.options) ||
        challenge.options.length !== 4 ||
        challenge.options.some((option) => typeof option !== "string") ||
        !Number.isInteger(challenge.answerIndex) ||
        challenge.answerIndex < 0 || challenge.answerIndex > 3 ||
        typeof challenge.explanation !== "string" ||
        typeof challenge.hint !== "string"
      ) {
        return json({ error: "El formato del reto generado no es válido" }, 502, cors);
      }

      return json(challenge, 200, cors);
    } catch (error) {
      console.error("Challenge generation failed", error?.message || "unknown");
      return json({
        error: "Error al conectar con el servicio de IA",
        detail: error?.message || "Error desconocido",
      }, 502, cors);
    }
  },
};
