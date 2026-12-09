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
