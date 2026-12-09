import { useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as ImagePicker from "expo-image-picker";

type PlantAnalysis = {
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

const analysisUrl = process.env.EXPO_PUBLIC_PLANT_ANALYSIS_URL;

export default function Index() {
  const [photo, setPhoto] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [analysis, setAnalysis] = useState<PlantAnalysis | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function choosePhoto(source: "camera" | "library") {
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

        <View style={styles.scanPanel}>
          <View style={styles.scanHeader}>
            <Text style={styles.scanLabel}>01 / IMAGEN DE LA PLANTA</Text>
            {photo ? (
              <Pressable onPress={resetScanner} accessibilityRole="button">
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
              onPress={() => choosePhoto("camera")}
              disabled={busy}
              accessibilityRole="button"
              accessibilityState={{ disabled: busy }}
            >
              <Text style={styles.cameraIcon}>◉</Text>
              <Text style={styles.cameraButtonText}>Tomar foto</Text>
            </Pressable>
            <Pressable
              style={[styles.galleryButton, busy && styles.buttonDisabled]}
              onPress={() => choosePhoto("library")}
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
            onPress={analyzePhoto}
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

        {message ? (
          <View style={styles.notice}>
            <Text style={styles.noticeMark}>i</Text>
            <Text style={styles.noticeText}>{message}</Text>
          </View>
        ) : null}

        {analysis ? <AnalysisReport analysis={analysis} /> : null}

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

function AnalysisReport({ analysis }: { analysis: PlantAnalysis }) {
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
          <Text style={styles.confidence}>
            {confidencePercent}% COINCIDENCIA
          </Text>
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

function SpecialCareSection({
  items,
}: {
  items: PlantAnalysis["specialCare"];
}) {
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

const colors = {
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
  notice: { marginHorizontal: 16, marginTop: 12, padding: 13, backgroundColor: "#FFF1E7", borderLeftWidth: 3, borderLeftColor: colors.coral, flexDirection: "row", gap: 10 },
  noticeMark: { width: 18, height: 18, borderRadius: 9, overflow: "hidden", textAlign: "center", color: colors.white, backgroundColor: colors.coral, fontSize: 12, fontWeight: "800", lineHeight: 18 },
  noticeText: { flex: 1, color: "#704738", fontSize: 12, lineHeight: 18 },
  footerNote: { marginHorizontal: 23, marginTop: 24, flexDirection: "row", gap: 14 },
  footerNumber: { color: colors.leaf, fontSize: 12, fontWeight: "800", paddingTop: 2 },
  footerCopy: { flex: 1 },
  footerTitle: { color: colors.ink, fontSize: 14, fontWeight: "700" },
  footerText: { color: colors.muted, fontSize: 12, lineHeight: 18, marginTop: 5 },
  disclaimer: { marginHorizontal: 23, marginTop: 22, color: colors.muted, fontSize: 10, lineHeight: 15 },
  report: { marginHorizontal: 16, marginTop: 14, padding: 17, borderRadius: 8, backgroundColor: colors.white },
  reportTopline: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 },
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
