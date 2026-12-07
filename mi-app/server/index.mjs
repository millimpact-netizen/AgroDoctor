import { createServer } from "node:http";

const port = Number(process.env.PORT ?? 8787);
const model = process.env.PLANT_VISION_MODEL ?? "gpt-4o-mini";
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
  const prompt = `Analiza esta foto de una planta y responde en español con un objeto JSON, sin texto fuera del JSON. Identifica la especie solo si hay evidencia suficiente; expresa la confianza entre 0 y 1. Evalúa únicamente señales visibles de salud: no afirmes que hay una enfermedad o plaga como hecho si la imagen no lo demuestra. Si no es posible distinguirlas, indica que no se puede determinar y explica por qué en limitations. Da cuidados generales acordes a la especie identificada y señala cuando sean aproximados. Usa exactamente esta estructura: {"commonName":"nombre común o No identificada","scientificName":"nombre científico o No determinado","confidence":0.0,"health":{"status":"estado breve","summary":"evaluación visual cautelosa"},"symptoms":["síntoma visible o Ninguno visible"],"pests":["plaga visible o Ninguna visible"],"care":{"light":"luz","watering":"riego","humidity":"humedad","temperature":"temperatura","soil":"sustrato"},"observations":["observación útil"],"limitations":["límite de lo que puede concluirse de esta imagen"]}. No inventes detalles que no se aprecien en la foto.`;

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      max_tokens: 1100,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: prompt },
        {
          role: "user",
          content: [
            { type: "text", text: "Examina esta planta y sus señales visibles." },
            {
              type: "image_url",
              image_url: {
                url: `data:${mimeType};base64,${imageBase64}`,
                detail: "high",
              },
            },
          ],
        },
      ],
    }),
    signal: AbortSignal.timeout(60000),
  });

  if (!response.ok) {
    throw new Error(`El proveedor de análisis respondió con error (${response.status}).`);
  }

  const payload = await response.json();
  const content = payload.choices?.[0]?.message?.content;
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
    sendJson(response, 200, { ready: true, analysisConfigured: Boolean(process.env.OPENAI_API_KEY) });
    return;
  }

  if (request.method !== "POST" || url.pathname !== "/analyze") {
    sendJson(response, 404, { error: "Ruta no encontrada." });
    return;
  }

  if (!process.env.OPENAI_API_KEY) {
    sendJson(response, 503, { error: "Configura OPENAI_API_KEY en el servidor de análisis." });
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
      error: status === 413 || status === 400 ? error.message : "No se pudo analizar la imagen. Inténtalo de nuevo.",
    });
  }
});

server.listen(port, "0.0.0.0", () => {
  console.log(`Plant analysis server listening on port ${port}`);
});