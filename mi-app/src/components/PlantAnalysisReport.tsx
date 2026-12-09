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
