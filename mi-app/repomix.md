This file is a merged representation of the entire codebase, combined into a single document by Repomix.

# File Summary

## Purpose
This file contains a packed representation of the entire repository's contents.
It is designed to be easily consumable by AI systems for analysis, code review,
or other automated processes.

## File Format
The content is organized as follows:
1. This summary section
2. Repository information
3. Directory structure
4. Repository files (if enabled)
5. Multiple file entries, each consisting of:
  a. A header with the file path (## File: path/to/file)
  b. The full contents of the file in a code block

## Usage Guidelines
- This file should be treated as read-only. Any changes should be made to the
  original repository files, not this packed version.
- When processing this file, use the file path to distinguish
  between different files in the repository.
- Be aware that this file may contain sensitive information. Handle it with
  the same level of security as you would the original repository.

## Notes
- Some files may have been excluded based on .gitignore rules and Repomix's configuration
- Binary files are not included in this packed representation. Please refer to the Repository Structure section for a complete list of file paths, including binary files
- Files matching patterns in .gitignore are excluded
- Files matching default ignore patterns are excluded
- Files are sorted by Git change count (files with more changes are at the bottom)

# Directory Structure
````
assets/
  expo.icon/
    Assets/
      expo-symbol 2.svg
      grid.png
    icon.json
  images/
    android-icon-background.png
    android-icon-foreground.png
    android-icon-monochrome.png
    favicon.png
    icon.png
    splash-icon.png
server/
  index.mjs
src/
  app/
    _layout.tsx
    index.tsx
  components/
    PlantAnalysisReport.tsx
    PlantImagePicker.tsx
    PlantScanner.tsx
  theme/
    colors.ts
  types/
    plant.ts
.env.example
.gitignore
app.json
app.json.vwzbKbIfINDUKjo2mLq6cITN-c6lDi_OIOqW1oNnZRM
LICENSE
package.json
README.md
tsconfig.json
````

# Files

## File: assets/expo.icon/Assets/expo-symbol 2.svg
````xml
<svg width="652" height="606" viewBox="0 0 652 606" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M353.554 0H298.446C273.006 0 249.684 14.6347 237.962 37.9539L4.37994 502.646C-1.04325 513.435 -1.45067 526.178 3.2716 537.313L22.6123 582.918C34.6475 611.297 72.5404 614.156 88.4414 587.885L309.863 222.063C313.34 216.317 319.439 212.826 326 212.826C332.561 212.826 338.659 216.317 342.137 222.063L563.559 587.885C579.46 614.156 617.352 611.297 629.388 582.918L648.728 537.313C653.451 526.178 653.043 513.435 647.62 502.646L414.038 37.9539C402.316 14.6347 378.994 0 353.554 0Z" fill="white"/>
</svg>
````

## File: assets/expo.icon/icon.json
````json
{
  "fill" : {
    "automatic-gradient" : "extended-srgb:0.00000,0.47843,1.00000,1.00000"
  },
  "groups" : [
    {
      "layers" : [
        {
          "image-name" : "expo-symbol 2.svg",
          "name" : "expo-symbol 2",
          "position" : {
            "scale" : 1,
            "translation-in-points" : [
              1.1008400065293245e-05,
              -16.046875
            ]
          }
        },
        {
          "image-name" : "grid.png",
          "name" : "grid"
        }
      ],
      "shadow" : {
        "kind" : "neutral",
        "opacity" : 0.5
      },
      "translucency" : {
        "enabled" : true,
        "value" : 0.5
      }
    }
  ],
  "supported-platforms" : {
    "circles" : [
      "watchOS"
    ],
    "squares" : "shared"
  }
}
````

## File: server/index.mjs
````javascript
import { createServer } from "node:http";

const port = Number(process.env.PORT ?? 8787);
const model = process.env.GEMINI_MODEL ?? "gemini-3.5-flash-lite";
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
````

## File: src/app/_layout.tsx
````typescript
import { Stack } from "expo-router";

export default function RootLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
````

## File: src/app/index.tsx
````typescript
export { default } from "../components/PlantScanner";
````

## File: src/components/PlantAnalysisReport.tsx
````typescript
import { StyleSheet, Text, View } from "react-native";
import { colors } from "../theme/colors";
import type { PlantAnalysis } from "../types/plant";

export default function PlantAnalysisReport({ analysis }: { analysis: PlantAnalysis }) {
  const confidencePercent =
    typeof analysis.confidence === "number"
      ? Math.round(Math.max(0, Math.min(1, analysis.confidence)) * 100)
      : null;
  const confidenceLabel =
    confidencePercent === null
      ? ""
      : confidencePercent < 45
        ? "BAJA"
        : confidencePercent < 75
          ? "MEDIA"
          : "ALTA";
  const confidenceColor =
    confidencePercent === null || confidencePercent < 45
      ? colors.coral
      : confidencePercent < 75
        ? colors.muted
        : colors.leaf;
  const healthColor =
    analysis.health?.status?.toLowerCase().includes("sano") ||
    analysis.health?.status?.toLowerCase().includes("saludable")
      ? colors.leaf
      : colors.coral;

  return (
    <View style={styles.report}>
      <View style={styles.reportTopline}>
        <Text style={styles.scanLabel}>02 / RESULTADO DEL ANÁLISIS</Text>
        {confidencePercent !== null ? (
          <Text style={styles.confidence}>{confidencePercent}% COINCIDENCIA</Text>
        ) : null}
      </View>
      {confidencePercent !== null ? (
        <View style={styles.confidenceMeter}>
          <View
            accessible
            accessibilityRole="progressbar"
            accessibilityLabel={`Confianza de identificación ${confidencePercent}%`}
            accessibilityValue={{ min: 0, max: 100, now: confidencePercent }}
            style={styles.confidenceTrack}
          >
            <View
              style={[
                styles.confidenceFill,
                { width: `${confidencePercent}%`, backgroundColor: confidenceColor },
              ]}
            />
          </View>
          <Text style={[styles.confidenceLevel, { color: confidenceColor }]}>
            {confidenceLabel}
          </Text>
        </View>
      ) : null}
      <Text style={styles.plantName}>{analysis.commonName ?? "Planta identificada"}</Text>
      {analysis.scientificName ? (
        <Text style={styles.scientificName}>{analysis.scientificName}</Text>
      ) : null}

      <View style={styles.healthBox}>
        <View style={[styles.healthDot, { backgroundColor: healthColor }]} />
        <View style={styles.healthCopy}>
          <Text style={styles.healthStatus}>
            {analysis.health?.status ?? "Estado no determinado"}
          </Text>
          <Text style={styles.reportBody}>
            {analysis.health?.summary ?? "No se recibió una evaluación de salud."}
          </Text>
        </View>
      </View>

      <InfoSection
        title="CUIDADOS"
        items={[
          ["Luz", analysis.care?.light],
          ["Riego", analysis.care?.watering],
          ["Humedad", analysis.care?.humidity],
          ["Temperatura", analysis.care?.temperature],
          ["Sustrato", analysis.care?.soil],
        ]}
      />
      <InfoSection
        title="SEÑALES OBSERVADAS"
        items={[
          ["Síntomas", analysis.symptoms?.join(" · ") || "Sin síntomas visibles reportados"],
          ["Plagas", analysis.pests?.join(" · ") || "Sin rastros reportados"],
        ]}
      />
      <SpecialCareSection items={analysis.specialCare} />
      {analysis.observations?.length ? (
        <InfoSection
          title="OTRAS OBSERVACIONES"
          items={analysis.observations.map((item, index) => [`Nota ${index + 1}`, item])}
        />
      ) : null}
      {analysis.limitations?.length ? (
        <Text style={styles.limitations}>{analysis.limitations.join(" ")}</Text>
      ) : null}
    </View>
  );
}

function SpecialCareSection({ items }: { items: PlantAnalysis["specialCare"] }) {
  return (
    <View style={styles.specialCare}>
      <Text style={styles.sectionTitle}>CUIDADOS ESPECIALES</Text>
      {items?.length ? (
        items.map((item, index) => (
          <View key={`${item.problem}-${index}`} style={styles.specialCareItem}>
            <Text style={styles.specialCareProblem}>{item.problem}</Text>
            {item.steps.length ? (
              <View style={styles.specialCareGroup}>
                <Text style={styles.specialCareLabel}>Qué hacer</Text>
                {item.steps.map((step, stepIndex) => (
                  <Text key={stepIndex} style={styles.specialCareText}>
                    {stepIndex + 1}. {step}
                  </Text>
                ))}
              </View>
            ) : null}
            {item.avoid.length ? (
              <View style={styles.specialCareGroup}>
                <Text style={styles.specialCareLabel}>Qué evitar</Text>
                {item.avoid.map((action, actionIndex) => (
                  <Text key={actionIndex} style={styles.specialCareText}>
                    {action}
                  </Text>
                ))}
              </View>
            ) : null}
            {item.followUp ? (
              <View style={styles.specialCareGroup}>
                <Text style={styles.specialCareLabel}>Seguimiento</Text>
                <Text style={styles.specialCareText}>{item.followUp}</Text>
              </View>
            ) : null}
          </View>
        ))
      ) : (
        <Text style={styles.specialCareText}>
          No se detectaron señales que requieran un tratamiento especial. Mantén los cuidados generales y vigila cambios.
        </Text>
      )}
    </View>
  );
}

function InfoSection({
  title,
  items,
}: {
  title: string;
  items: [string, string | undefined][];
}) {
  const availableItems = items.filter((item): item is [string, string] => Boolean(item[1]));
  if (!availableItems.length) return null;

  return (
    <View style={styles.infoSection}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {availableItems.map(([label, value]) => (
        <View key={label} style={styles.infoRow}>
          <Text style={styles.infoLabel}>{label}</Text>
          <Text style={styles.infoValue}>{value}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  report: { marginHorizontal: 16, marginTop: 14, padding: 17, borderRadius: 8, backgroundColor: colors.white },
  reportTopline: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 },
  scanLabel: { color: colors.muted, fontSize: 10, fontWeight: "800", letterSpacing: 1.15 },
  confidence: { color: colors.leaf, fontSize: 9, fontWeight: "800", letterSpacing: 0.6 },
  confidenceMeter: { flexDirection: "row", alignItems: "center", gap: 9, marginTop: 10 },
  confidenceTrack: { height: 6, flex: 1, overflow: "hidden", borderRadius: 3, backgroundColor: colors.line },
  confidenceFill: { height: "100%", borderRadius: 3 },
  confidenceLevel: { width: 40, textAlign: "right", fontSize: 10, fontWeight: "700" },
  plantName: { color: colors.ink, fontSize: 25, lineHeight: 30, fontWeight: "700", marginTop: 13 },
  scientificName: { color: colors.muted, fontSize: 13, fontStyle: "italic", marginTop: 2 },
  healthBox: { marginTop: 16, padding: 13, borderRadius: 5, backgroundColor: "#F1F4EC", flexDirection: "row", gap: 10 },
  healthDot: { width: 8, height: 8, marginTop: 5, borderRadius: 4 },
  healthCopy: { flex: 1 },
  healthStatus: { color: colors.ink, fontSize: 13, fontWeight: "800" },
  reportBody: { color: colors.muted, fontSize: 12, lineHeight: 18, marginTop: 4 },
  infoSection: { marginTop: 18 },
  sectionTitle: { color: colors.leaf, fontSize: 10, fontWeight: "800", letterSpacing: 1.2, marginBottom: 7 },
  infoRow: { borderTopWidth: 1, borderTopColor: colors.line, paddingVertical: 9, flexDirection: "row", gap: 12 },
  infoLabel: { width: 76, color: colors.muted, fontSize: 11, fontWeight: "700" },
  infoValue: { flex: 1, color: colors.ink, fontSize: 12, lineHeight: 17 },
  specialCare: { marginTop: 18, padding: 13, borderRadius: 5, borderLeftWidth: 3, borderLeftColor: colors.leaf, backgroundColor: "#F1F4EC" },
  specialCareItem: { borderTopWidth: 1, borderTopColor: colors.line, paddingTop: 11, marginTop: 9 },
  specialCareProblem: { color: colors.ink, fontSize: 13, fontWeight: "800" },
  specialCareGroup: { marginTop: 9 },
  specialCareLabel: { color: colors.leaf, fontSize: 10, fontWeight: "800", letterSpacing: 0.6, marginBottom: 3 },
  specialCareText: { color: colors.ink, fontSize: 12, lineHeight: 18, marginTop: 3 },
  limitations: { color: colors.muted, fontSize: 10, lineHeight: 15, marginTop: 15 },
});
````

## File: src/components/PlantImagePicker.tsx
````typescript
import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import type * as ImagePicker from "expo-image-picker";
import { colors } from "../theme/colors";

type PlantImagePickerProps = {
  photo: ImagePicker.ImagePickerAsset | null;
  busy: boolean;
  onChoosePhoto: (source: "camera" | "library") => void;
  onAnalyze: () => void;
  onReset: () => void;
};

export default function PlantImagePicker({
  photo,
  busy,
  onChoosePhoto,
  onAnalyze,
  onReset,
}: PlantImagePickerProps) {
  return (
    <View style={styles.scanPanel}>
      <View style={styles.scanHeader}>
        <Text style={styles.scanLabel}>01 / IMAGEN DE LA PLANTA</Text>
        {photo ? (
          <Pressable onPress={onReset} accessibilityRole="button">
            <Text style={styles.resetText}>Quitar</Text>
          </Pressable>
        ) : (
          <View style={styles.liveTag}>
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>LISTO</Text>
          </View>
        )}
      </View>

      <View style={styles.imageFrame}>
        {photo ? (
          <Image source={{ uri: photo.uri }} style={styles.preview} />
        ) : (
          <View style={styles.emptyFrame}>
            <View style={styles.targetOuter}>
              <View style={styles.targetInner}>
                <Text style={styles.targetGlyph}>+</Text>
              </View>
            </View>
            <Text style={styles.frameTitle}>Encuadra la planta</Text>
            <Text style={styles.frameHint}>
              Mejor con luz natural y hojas visibles
            </Text>
          </View>
        )}
        {photo && (
          <View style={styles.imageBadge}>
            <Text style={styles.imageBadgeText}>FOTO CARGADA</Text>
          </View>
        )}
      </View>

      <View style={styles.actions}>
        <Pressable
          style={[styles.cameraButton, busy && styles.buttonDisabled]}
          onPress={() => onChoosePhoto("camera")}
          disabled={busy}
          accessibilityRole="button"
          accessibilityState={{ disabled: busy }}
        >
          <Text style={styles.cameraIcon}>◉</Text>
          <Text style={styles.cameraButtonText}>Tomar foto</Text>
        </Pressable>
        <Pressable
          style={[styles.galleryButton, busy && styles.buttonDisabled]}
          onPress={() => onChoosePhoto("library")}
          disabled={busy}
          accessibilityRole="button"
          accessibilityState={{ disabled: busy }}
        >
          <Text style={styles.galleryIcon}>▧</Text>
          <Text style={styles.galleryButtonText}>Galería</Text>
        </Pressable>
      </View>

      <Pressable
        style={[styles.analyzeButton, (!photo || busy) && styles.buttonDisabled]}
        onPress={onAnalyze}
        disabled={!photo || busy}
        accessibilityRole="button"
      >
        {busy ? (
          <ActivityIndicator color={colors.white} />
        ) : (
          <>
            <Text style={styles.analyzeButtonText}>Analizar planta</Text>
            <Text style={styles.analyzeArrow}>↗</Text>
          </>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  scanPanel: { marginHorizontal: 16, marginTop: 18, padding: 16, backgroundColor: colors.white, borderRadius: 8 },
  scanHeader: { height: 26, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  scanLabel: { color: colors.muted, fontSize: 10, fontWeight: "800", letterSpacing: 1.15 },
  liveTag: { flexDirection: "row", alignItems: "center", gap: 5 },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.leaf },
  liveText: { color: colors.leaf, fontSize: 9, fontWeight: "800", letterSpacing: 1 },
  resetText: { color: colors.coral, fontSize: 12, fontWeight: "700" },
  imageFrame: {
    height: 260,
    overflow: "hidden",
    borderRadius: 5,
    backgroundColor: "#E8EDE3",
    marginTop: 10,
  },
  preview: { width: "100%", height: "100%", resizeMode: "cover" },
  emptyFrame: { flex: 1, alignItems: "center", justifyContent: "center" },
  targetOuter: {
    width: 72,
    height: 72,
    borderWidth: 1,
    borderColor: "#8DA18A",
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  targetInner: {
    width: 48,
    height: 48,
    borderWidth: 1,
    borderColor: "#B6C2AE",
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  targetGlyph: { color: colors.leaf, fontSize: 26, fontWeight: "300", lineHeight: 29 },
  frameTitle: { color: colors.ink, fontSize: 15, fontWeight: "700", marginTop: 15 },
  frameHint: { color: colors.muted, fontSize: 11, marginTop: 5 },
  imageBadge: { position: "absolute", left: 10, bottom: 10, paddingHorizontal: 9, paddingVertical: 6, backgroundColor: colors.forest, borderRadius: 3 },
  imageBadgeText: { color: colors.white, fontSize: 9, fontWeight: "800", letterSpacing: 1 },
  actions: { flexDirection: "row", gap: 9, marginTop: 12 },
  cameraButton: { flex: 1, minHeight: 48, borderRadius: 5, backgroundColor: colors.forest, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  cameraIcon: { color: colors.lime, fontSize: 17, lineHeight: 20 },
  cameraButtonText: { color: colors.white, fontSize: 13, fontWeight: "700" },
  galleryButton: { width: 115, minHeight: 48, borderRadius: 5, borderWidth: 1, borderColor: colors.line, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 7 },
  galleryIcon: { color: colors.leaf, fontSize: 18, lineHeight: 21 },
  galleryButtonText: { color: colors.ink, fontSize: 13, fontWeight: "700" },
  analyzeButton: { minHeight: 50, marginTop: 10, paddingHorizontal: 16, borderRadius: 5, backgroundColor: colors.leaf, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  buttonDisabled: { opacity: 0.45 },
  analyzeButtonText: { color: colors.white, fontSize: 14, fontWeight: "800" },
  analyzeArrow: { color: colors.lime, fontSize: 21, fontWeight: "600" },
});
````

## File: src/components/PlantScanner.tsx
````typescript
import { useState } from "react";
import { ScrollView, StatusBar, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as ImagePicker from "expo-image-picker";
import PlantAnalysisReport from "./PlantAnalysisReport";
import PlantImagePicker from "./PlantImagePicker";
import { colors } from "../theme/colors";
import type { PlantAnalysis } from "../types/plant";

const analysisUrl = process.env.EXPO_PUBLIC_PLANT_ANALYSIS_URL;

type PhotoSource = "camera" | "library";

export default function PlantScanner() {
  const [photo, setPhoto] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [analysis, setAnalysis] = useState<PlantAnalysis | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function choosePhoto(source: PhotoSource) {
    if (busy) return;

    setMessage("");
    setAnalysis(null);

    try {
      if (source === "camera") {
        const permission = await ImagePicker.requestCameraPermissionsAsync();
        if (!permission.granted) {
          setMessage("Necesitamos permiso de cámara para tomar la foto.");
          return;
        }
      }

      const result =
        source === "camera"
          ? await ImagePicker.launchCameraAsync({
              mediaTypes: ["images"],
              quality: 0.8,
              base64: true,
            })
          : await ImagePicker.launchImageLibraryAsync({
              mediaTypes: ["images"],
              quality: 0.8,
              base64: true,
            });

      if (!result.canceled && result.assets[0]) {
        setPhoto(result.assets[0]);
      }
    } catch {
      setMessage(
        source === "camera"
          ? "No se pudo abrir la cámara. Revisa los permisos e inténtalo de nuevo."
          : "No se pudo abrir la galería. Inténtalo de nuevo."
      );
    }
  }

  async function analyzePhoto() {
    if (!photo) return;
    if (!analysisUrl) {
      setMessage(
        "La foto está lista. Para identificar la especie y revisar su salud, configura EXPO_PUBLIC_PLANT_ANALYSIS_URL con la URL de tu servicio de análisis."
      );
      return;
    }
    if (!photo.base64) {
      setMessage("No se pudo leer la imagen. Prueba con otra foto.");
      return;
    }

    setBusy(true);
    setMessage("");
    setAnalysis(null);
    try {
      const response = await fetch(analysisUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: photo.base64,
          mimeType: photo.mimeType ?? "image/jpeg",
        }),
      });
      if (!response.ok) {
        const errorResult = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(
          errorResult?.error ?? `El servicio respondió con error (${response.status}).`
        );
      }
      const result = (await response.json()) as {
        analysis?: PlantAnalysis;
      } & PlantAnalysis;
      setAnalysis(result.analysis ?? result);
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "No se pudo completar el análisis. Inténtalo de nuevo."
      );
    } finally {
      setBusy(false);
    }
  }

  function resetScanner() {
    setPhoto(null);
    setAnalysis(null);
    setMessage("");
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <StatusBar barStyle="light-content" />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.topBar}>
          <View style={styles.brandMark}>
            <Text style={styles.brandMarkText}>B</Text>
          </View>
          <Text style={styles.brandName}>BOTÁNICA</Text>
          <Text style={styles.topLabel}>LAB · 01</Text>
        </View>

        <View style={styles.intro}>
          <Text style={styles.eyebrow}>OBSERVA · IDENTIFICA · CUIDA</Text>
          <Text style={styles.title}>Tu planta,{"\n"}bajo la lupa.</Text>
          <Text style={styles.subtitle}>
            Una foto para conocer qué crece y cómo está.
          </Text>
        </View>

        <PlantImagePicker
          photo={photo}
          busy={busy}
          onChoosePhoto={choosePhoto}
          onAnalyze={analyzePhoto}
          onReset={resetScanner}
        />

        {message ? (
          <View style={styles.notice}>
            <Text style={styles.noticeMark}>i</Text>
            <Text style={styles.noticeText}>{message}</Text>
          </View>
        ) : null}

        {analysis ? <PlantAnalysisReport analysis={analysis} /> : null}

        {!analysis && !message ? (
          <View style={styles.footerNote}>
            <Text style={styles.footerNumber}>02</Text>
            <View style={styles.footerCopy}>
              <Text style={styles.footerTitle}>Un buen diagnóstico empieza aquí</Text>
              <Text style={styles.footerText}>
                Fotografía las hojas por ambos lados y cualquier zona afectada.
              </Text>
            </View>
          </View>
        ) : null}
        <Text style={styles.disclaimer}>
          La evaluación visual es orientativa; confirma cualquier tratamiento con un especialista.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.forest },
  content: { paddingBottom: 36, backgroundColor: colors.paper },
  topBar: {
    height: 64,
    paddingHorizontal: 22,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.forest,
  },
  brandMark: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.lime,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 9,
  },
  brandMarkText: { color: colors.forest, fontSize: 17, fontWeight: "800" },
  brandName: { color: colors.white, fontSize: 12, fontWeight: "800", letterSpacing: 1.8 },
  topLabel: { color: "#A8B6AA", fontSize: 10, fontWeight: "700", marginLeft: "auto", letterSpacing: 1.4 },
  intro: { paddingHorizontal: 24, paddingTop: 31, paddingBottom: 25, backgroundColor: colors.forest },
  eyebrow: { color: colors.lime, fontSize: 10, fontWeight: "800", letterSpacing: 1.7 },
  title: { color: colors.white, fontSize: 39, lineHeight: 43, fontWeight: "700", marginTop: 15 },
  subtitle: { color: "#C2CDC3", fontSize: 14, marginTop: 11, lineHeight: 21 },
  notice: { marginHorizontal: 16, marginTop: 12, padding: 13, backgroundColor: "#FFF1E7", borderLeftWidth: 3, borderLeftColor: colors.coral, flexDirection: "row", gap: 10 },
  noticeMark: { width: 18, height: 18, borderRadius: 9, overflow: "hidden", textAlign: "center", color: colors.white, backgroundColor: colors.coral, fontSize: 12, fontWeight: "800", lineHeight: 18 },
  noticeText: { flex: 1, color: "#704738", fontSize: 12, lineHeight: 18 },
  footerNote: { marginHorizontal: 23, marginTop: 24, flexDirection: "row", gap: 14 },
  footerNumber: { color: colors.leaf, fontSize: 12, fontWeight: "800", paddingTop: 2 },
  footerCopy: { flex: 1 },
  footerTitle: { color: colors.ink, fontSize: 14, fontWeight: "700" },
  footerText: { color: colors.muted, fontSize: 12, lineHeight: 18, marginTop: 5 },
  disclaimer: { marginHorizontal: 23, marginTop: 22, color: colors.muted, fontSize: 10, lineHeight: 15 },
});
````

## File: src/theme/colors.ts
````typescript
export const colors = {
  forest: "#183D32",
  ink: "#19251F",
  leaf: "#3B7655",
  lime: "#D6ED87",
  paper: "#F4F3EB",
  white: "#FFFFFF",
  muted: "#778078",
  line: "#E2E4DA",
  coral: "#C76F54",
};
````

## File: src/types/plant.ts
````typescript
export type PlantAnalysis = {
  commonName?: string;
  scientificName?: string;
  confidence?: number;
  health?: { status?: string; summary?: string };
  symptoms?: string[];
  pests?: string[];
  specialCare?: {
    problem: string;
    steps: string[];
    avoid: string[];
    followUp: string;
  }[];
  care?: {
    light?: string;
    watering?: string;
    humidity?: string;
    temperature?: string;
    soil?: string;
  };
  observations?: string[];
  limitations?: string[];
};
````

## File: .env.example
````
EXPO_PUBLIC_PLANT_ANALYSIS_URL=http://localhost:8787/analyze
````

## File: .gitignore
````
# Learn more https://docs.github.com/en/get-started/getting-started-with-git/ignoring-files

# dependencies
node_modules/

# Expo
.expo/
dist/
web-build/
expo-env.d.ts

# Native
.kotlin/
*.orig.*
*.jks
*.p8
*.p12
*.key
*.mobileprovision

# Metro
.metro-health-check*

# debug
npm-debug.*
yarn-debug.*
yarn-error.*

# macOS
.DS_Store
*.pem

# local env files
.env
.env.*
!.env.example
.env*.local

# typescript
*.tsbuildinfo

example

# generated native folders
/ios
/android
````

## File: app.json
````json
{
  "expo": {
    "name": "miapp",
    "slug": "expo-template-default",
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/images/icon.png",
    "scheme": "miapp",
    "userInterfaceStyle": "automatic",
    "ios": {
      "icon": "./assets/expo.icon"
    },
    "android": {
      "adaptiveIcon": {
        "backgroundColor": "#E6F4FE",
        "foregroundImage": "./assets/images/android-icon-foreground.png",
        "backgroundImage": "./assets/images/android-icon-background.png",
        "monochromeImage": "./assets/images/android-icon-monochrome.png"
      },
      "predictiveBackGestureEnabled": false
    },
    "web": {
      "output": "server",
      "favicon": "./assets/images/favicon.png"
    },
    "plugins": [
      "expo-router",
      [
        "expo-image-picker",
        {
          "photosPermission": "Permite que Botánica acceda a tus fotos para analizar plantas.",
          "cameraPermission": "Permite que Botánica tome fotos de plantas para analizarlas."
        }
      ],
      [
        "expo-splash-screen",
        {
          "backgroundColor": "#208AEF",
          "image": "./assets/images/splash-icon.png",
          "imageWidth": 76
        }
      ]
    ],
    "experiments": {
      "typedRoutes": true,
      "reactCompiler": true
    }
  }
}
````

## File: app.json.vwzbKbIfINDUKjo2mLq6cITN-c6lDi_OIOqW1oNnZRM
````
{
  "expo": {
    "name": "mi-app",
    "slug": "mi-app",
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/images/icon.png",
    "scheme": "miapp",
    "userInterfaceStyle": "automatic",
    "ios": {
      "icon": "./assets/expo.icon"
    },
    "android": {
      "adaptiveIcon": {
        "backgroundColor": "#E6F4FE",
        "foregroundImage": "./assets/images/android-icon-foreground.png",
        "backgroundImage": "./assets/images/android-icon-background.png",
        "monochromeImage": "./assets/images/android-icon-monochrome.png"
      },
      "predictiveBackGestureEnabled": false
    },
    "web": {
      "output": "server",
      "favicon": "./assets/images/favicon.png"
    },
    "plugins": [
      "expo-router",
      [
        "expo-splash-screen",
        {
          "backgroundColor": "#208AEF",
          "image": "./assets/images/splash-icon.png",
          "imageWidth": 76
        }
      ]
    ],
    "experiments": {
      "typedRoutes": true,
      "reactCompiler": true
    }
  }
}
````

## File: LICENSE
````
The MIT License (MIT)

Copyright (c) 2015-present 650 Industries, Inc. (aka Expo)

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
````

## File: package.json
````json
{
  "name": "expo-template-default",
  "version": "58.0.37",
  "license": "0BSD",
  "repository": {
    "type": "git",
    "url": "https://github.com/expo/expo.git",
    "directory": "templates/expo-template-default"
  },
  "main": "expo-router/entry",
  "dependencies": {
    "@expo/ui": "~58.1.0",
    "expo": "~58.1.1",
    "expo-constants": "~58.0.16",
    "expo-device": "~58.0.5",
    "expo-font": "~58.0.12",
    "expo-glass-effect": "~58.0.6",
    "expo-image": "~58.0.19",
    "expo-image-picker": "^58.0.10",
    "expo-linking": "~58.0.17",
    "expo-router": "~58.0.34",
    "expo-splash-screen": "~58.0.15",
    "expo-status-bar": "~58.0.5",
    "expo-symbols": "~58.0.5",
    "expo-system-ui": "~58.0.7",
    "expo-web-browser": "~58.1.0",
    "react": "19.3.0",
    "react-dom": "19.3.0",
    "react-native": "0.88.1",
    "react-native-gesture-handler": "~3.3.0",
    "react-native-reanimated": "4.7.1",
    "react-native-safe-area-context": "~5.11.1",
    "react-native-screens": "~4.30.1",
    "react-native-web": "~0.21.4",
    "react-native-worklets": "0.13.0"
  },
  "devDependencies": {
    "@expo/ngrok": "^4.1.0",
    "@types/react": "~19.3.0",
    "typescript": "~6.0.3"
  },
  "scripts": {
    "start": "expo start",
    "reset-project": "node ./scripts/reset-project.js",
    "android": "expo start --android",
    "ios": "expo start --ios",
    "web": "expo start --web",
    "analysis:server": "node server/index.mjs",
    "lint": "expo lint"
  }
}
````

## File: README.md
````markdown
# AgroDoctor

## Ficha de entrega

- **Integrantes:** Mateo Lucero y Anthony Espinosa.
- **Nombre de la aplicación:** AgroDoctor.
- **Categoría:** aplicación móvil de apoyo a la agricultura sostenible.
- **Problemática social:** Los pequeños agricultores pueden perder cosechas e ingresos cuando detectan tarde señales de plagas o enfermedades. La falta de orientación también puede llevar al uso innecesario de pesticidas. AgroDoctor busca facilitar una primera revisión visual de las plantas y promover decisiones de cuidado más informadas, protegiendo la economía familiar rural y contribuyendo a una producción de alimentos más sostenible.

## Resumen funcional para evaluación

- **Arquitectura:** aplicación móvil Expo/React Native, servidor local Node.js y análisis visual con Gemini.
- **Entrada:** fotografía de una planta tomada con la cámara o elegida desde la galería.
- **Proceso:** la app envía la imagen al servidor local, que solicita a Gemini un análisis estructurado.
- **Salida comprobable:** identificación probable, confianza, señales visibles, posibles plagas, cuidados recomendados y limitaciones.
- **Límite importante:** el resultado es orientativo; no confirma enfermedades ni sustituye a un especialista.

## Funcionalidades completadas

- Captura de una foto con la cámara o selección desde la galería.
- Envío de la imagen a un servidor local de análisis con Gemini Vision.
- Reporte en español con identificación probable de la planta, nivel de confianza, señales visibles de salud, síntomas, posibles plagas, cuidados generales, cuidados especiales y limitaciones del análisis.
- Manejo de errores al abrir cámara o galería, y bloqueo de esos controles mientras se procesa un análisis.
- Interfaz organizada en componentes para el escáner, selector de imágenes y reporte.

El resultado es una orientación visual, no un diagnóstico confirmado. La identificación de una enfermedad específica, tratamientos ecológicos validados y alertas geográficas para otros agricultores son objetivos futuros, no funcionalidades implementadas actualmente.

## Demostración rápida

1. Inicia el servidor de análisis y Expo siguiendo los pasos de abajo.
2. En la app, toma o selecciona una fotografía de una planta y pulsa **Analizar planta**.
3. Comprueba que el reporte muestre la identificación probable, el nivel de confianza, las observaciones y los cuidados sugeridos.

## Requisitos

- Node.js y npm.
- Una clave de Google AI Studio para ejecutar el análisis con Gemini.

## Instalación y configuración

Desde una terminal, entra a la carpeta de la aplicación e instala las dependencias:

```powershell
cd mi-app
npm install
```

En `mi-app/.env`, configura la URL del servidor de análisis. El archivo debe contener esta línea, sin la clave de Gemini:

```env
EXPO_PUBLIC_PLANT_ANALYSIS_URL=http://localhost:8787/analyze
```

La clave de Gemini se configura solo en la terminal del servidor; no la escribas en `.env`, en una variable `EXPO_PUBLIC_` ni en archivos que vayas a subir a GitHub.

## Cómo iniciar la aplicación

1. Abre una terminal en `mi-app`, configura la clave y arranca el servidor de análisis:

   ```powershell
   $env:GEMINI_API_KEY="TU_CLAVE_DE_GOOGLE_AI_STUDIO"
   npm run analysis:server
   ```

   Deja esta terminal abierta. El servidor escucha en el puerto `8787` por defecto.

2. Abre una segunda terminal en `mi-app` y arranca Expo:

   ```powershell
   npm start
   ```

3. Para abrir la app, escanea el código QR con Expo Go o usa las opciones que muestra Expo en la terminal. Puedes pulsar `w` para abrir la versión web o `a` para usar un emulador Android configurado.

En un teléfono físico, `localhost` apunta al propio teléfono. Cambia la URL del archivo `.env` para usar la dirección IP local de la computadora, manteniendo el puerto `8787` y la ruta `/analyze`. El teléfono y la computadora deben estar conectados a la misma red. Reinicia Expo después de cambiar `.env`.

## Notas de seguridad y alcance

El servidor incluido está pensado para desarrollo local. Antes de publicarlo, se deben añadir autenticación, límites de uso y otras medidas de seguridad. Las observaciones de salud se basan únicamente en lo visible en la foto y no sustituyen la evaluación de un especialista agrícola.
````

## File: tsconfig.json
````json
{
  "extends": "expo/tsconfig.base",
  "compilerOptions": {
    "strict": true,
    "paths": {
      "@/*": [
        "./src/*"
      ],
      "@/assets/*": [
        "./assets/*"
      ]
    }
  },
  "include": [
    "**/*.ts",
    "**/*.tsx",
    ".expo/types/**/*.ts",
    "expo-env.d.ts"
  ]
}
````
