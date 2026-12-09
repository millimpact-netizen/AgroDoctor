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
