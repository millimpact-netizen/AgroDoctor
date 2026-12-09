import { createServer } from "node:http";

const port = Number(process.env.PORT ?? 8787);
const models = process.env.GEMINI_MODEL
  ? [process.env.GEMINI_MODEL]
  : ["gemini-2.5-flash", "gemini-3.5-flash", "gemini-3.5-flash-lite"];

const maxBodyBytes = 18 * 1024 * 1024;
const allowedMimeTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

function sendJson(response, status, data) {
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  });
  response.end(JSON.stringify(data));
}

async function readJson(request) {
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > maxBodyBytes) {
      const error = new Error("La imagen supera el tamaño permitido.");
      error.status = 413;
      throw error;
    }
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

async function analyzeImage(imageBase64, mimeType) {
  const prompt = `Analiza esta foto de una planta y responde en español con un objeto JSON, sin texto fuera del JSON. Identifica la especie solo si hay evidencia suficiente; expresa la confianza entre 0 y 1. Evalúa únicamente señales visibles de salud: no afirmes que hay una enfermedad o plaga como hecho si la imagen no lo demuestra. Si no es posible distinguirlas, indica que no se puede determinar y explica por qué en limitations. Da cuidados generales acordes a la especie identificada y señala cuando sean aproximados. Para cada problema o señal visible, añade en specialCare pasos prácticos y de bajo riesgo, qué evitar y cuándo revisar de nuevo o consultar a un especialista. No recomiendes pesticidas, fungicidas ni remedios caseros como tratamiento confirmado por una sola foto; si el problema no es claro, recomienda observación y confirmación antes de aplicar productos. Si no hay señales que requieran acciones especiales, devuelve specialCare como una lista vacía. Usa exactamente esta estructura: {"commonName":"nombre común o No identificada","scientificName":"nombre científico o No determinado","confidence":0.0,"health":{"status":"estado breve","summary":"evaluación visual cautelosa"},"symptoms":["síntoma visible o Ninguno visible"],"pests":["plaga visible o Ninguna visible"],"care":{"light":"luz","watering":"riego","humidity":"humedad","temperature":"temperatura","soil":"sustrato"},"specialCare":[{"problem":"problema visible o sospechado","steps":["acción prudente"],"avoid":["acción que podría empeorar el problema"],"followUp":"cuándo volver a revisar o pedir ayuda"}],"observations":["observación útil"],"limitations":["límite de lo que puede concluirse de esta imagen"]}. No inventes detalles que no se aprecien en la foto.`;
  const schema = {
    type: "object",
    properties: {
      commonName: { type: "string" },
      scientificName: { type: "string" },
      confidence: { type: "number" },
      health: {
        type: "object",
        properties: {
          status: { type: "string" },
          summary: { type: "string" },
        },
        required: ["status", "summary"],
      },
      symptoms: { type: "array", items: { type: "string" } },
      pests: { type: "array", items: { type: "string" } },
      specialCare: {
        type: "array",
        items: {
          type: "object",
          properties: {
            problem: { type: "string" },
            steps: { type: "array", items: { type: "string" } },
            avoid: { type: "array", items: { type: "string" } },
            followUp: { type: "string" },
          },
          required: ["problem", "steps", "avoid", "followUp"],
        },
      },
      care: {
        type: "object",
        properties: {
          light: { type: "string" },
          watering: { type: "string" },
          humidity: { type: "string" },
          temperature: { type: "string" },
          soil: { type: "string" },
        },
        required: ["light", "watering", "humidity", "temperature", "soil"],
      },
      observations: { type: "array", items: { type: "string" } },
      limitations: { type: "array", items: { type: "string" } },
    },
    required: [
      "commonName",
      "scientificName",
      "confidence",
      "health",
      "symptoms",
      "pests",
      "specialCare",
      "care",
      "observations",
      "limitations",
    ],
  };

  const response = await fetch(
    "https://generativelanguage.googleapis.com/v1beta/interactions",
    {
      method: "POST",
      headers: {
        "x-goog-api-key": process.env.GEMINI_API_KEY,
        "Content-Type": "application/json",
        "Api-Revision": "2026-05-20",
      },
      body: JSON.stringify({
        model,
        store: false,
        input: [
          { type: "text", text: `${prompt}\n\nExamina esta planta y sus señales visibles.` },
          { type: "image", data: imageBase64, mime_type: mimeType },
        ],
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema,
        },
      }),
      signal: AbortSignal.timeout(60000),
    }
  );

  if (!response.ok) {
    const providerError = await response.json().catch(() => null);
    const error = new Error(
      providerError?.error?.message ?? `Gemini respondió con error (${response.status}).`
    );
    error.publicMessage = error.message;
    throw error;
  }

  const payload = await response.json();
  const content =
    payload.output_text ??
    payload.steps
      ?.filter((step) => step.type === "model_output")
      .flatMap((step) => step.content ?? [])
      .filter((part) => part.type === "text")
      .map((part) => part.text ?? "")
      .join("");
  if (typeof content !== "string") {
    throw new Error("El proveedor no devolvió un análisis válido.");
  }
  return JSON.parse(content);
}

const server = createServer(async (request, response) => {
  const url = new URL(request.url ?? "/", "http://localhost");

  if (request.method === "OPTIONS") {
    sendJson(response, 204, {});
    return;
  }

  if (request.method === "GET" && url.pathname === "/health") {
    sendJson(response, 200, { ready: true, analysisConfigured: Boolean(process.env.GEMINI_API_KEY) });
    return;
  }

  if (request.method !== "POST" || url.pathname !== "/analyze") {
    sendJson(response, 404, { error: "Ruta no encontrada." });
    return;
  }

  if (!process.env.GEMINI_API_KEY) {
    sendJson(response, 503, { error: "Configura GEMINI_API_KEY en el servidor de análisis." });
    return;
  }

  try {
    const { imageBase64, mimeType } = await readJson(request);
    if (typeof imageBase64 !== "string" || !imageBase64.length) {
      sendJson(response, 400, { error: "Falta la imagen que se va a analizar." });
      return;
    }
    if (!allowedMimeTypes.has(mimeType)) {
      sendJson(response, 415, { error: "Usa una imagen JPG, PNG o WebP." });
      return;
    }

    const analysis = await analyzeImage(imageBase64, mimeType);
    sendJson(response, 200, { analysis });
  } catch (error) {
    const status = error.status ?? 502;
    sendJson(response, status, {
      error: status === 413 || status === 400
        ? error.message
        : error.publicMessage ?? "No se pudo analizar la imagen. Inténtalo de nuevo.",
    });
  }
});

server.listen(port, "0.0.0.0", () => {
  console.log(`Plant analysis server listening on port ${port}`);
});