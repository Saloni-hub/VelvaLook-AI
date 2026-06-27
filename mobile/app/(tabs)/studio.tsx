import { useCallback, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Image,
  TextInput,
  ActivityIndicator,
  Alert,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { useLocalSearchParams } from "expo-router";
import {
  CATEGORY_LABELS,
  LOOK_CATALOG,
  type AnalysisResult,
  type LookCategory,
  type StyleRecommendation,
} from "@glamora/shared";
import { analyzePhoto, generatePreview, getRecommendations } from "../../lib/api";
import { colors } from "../../lib/theme";

const CATEGORIES: LookCategory[] = ["hairstyle", "makeup", "bridal"];

export default function StudioScreen() {
  const params = useLocalSearchParams<{ category?: string }>();
  const initialCategory =
    CATEGORIES.includes(params.category as LookCategory)
      ? (params.category as LookCategory)
      : "hairstyle";

  const [category, setCategory] = useState<LookCategory>(initialCategory);
  const [image, setImage] = useState<string | null>(null);
  const [preferences, setPreferences] = useState("");
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [recommendations, setRecommendations] = useState<StyleRecommendation[]>([]);
  const [previewsByTitle, setPreviewsByTitle] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [generatingTitle, setGeneratingTitle] = useState<string | null>(null);
  const [hasResults, setHasResults] = useState(false);

  const pickImage = useCallback(async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("Permission needed", "Please allow photo access to try on looks.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.8,
      base64: true,
    });

    if (!result.canceled && result.assets[0]?.base64) {
      const mime = result.assets[0].mimeType ?? "image/jpeg";
      setImage(`data:${mime};base64,${result.assets[0].base64}`);
    }
  }, []);

  const handleAnalyze = useCallback(async () => {
    setLoading(true);
    setAnalysis(null);
    setRecommendations([]);
    setPreviewsByTitle({});

    try {
      let analysisData: AnalysisResult | null = null;

      if (image) {
        const res = await analyzePhoto(image, category);
        analysisData = res.analysis;
        setAnalysis(analysisData);
      }

      const recRes = await getRecommendations(category, analysisData, preferences || undefined);
      setRecommendations(recRes.recommendations);
      setHasResults(true);
    } catch (err) {
      Alert.alert("Error", err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, [image, category, preferences]);

  const handlePreview = useCallback(
    async (rec: StyleRecommendation) => {
      if (!image) {
        Alert.alert("Photo required", "Upload your photo first to preview on your face.");
        return;
      }

      setGeneratingTitle(rec.title);
      try {
        const res = await generatePreview(rec.title, category, rec.description, image);
        setPreviewsByTitle((prev) => ({ ...prev, [rec.title]: res.imageUrl }));
      } catch (err) {
        Alert.alert("Preview failed", err instanceof Error ? err.message : "Could not generate preview");
      } finally {
        setGeneratingTitle(null);
      }
    },
    [image, category]
  );

  const catalogLooks = LOOK_CATALOG.filter((l) => l.category === category);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.heading}>Virtual Try-On Studio</Text>
      <Text style={styles.subheading}>
        Upload your photo, pick a category, and let AI find your perfect look
      </Text>

      <View style={styles.tabs}>
        {CATEGORIES.map((cat) => (
          <Pressable
            key={cat}
            onPress={() => {
              setCategory(cat);
              setHasResults(false);
            }}
            style={[styles.tab, category === cat && styles.tabActive]}
          >
            <Text style={[styles.tabText, category === cat && styles.tabTextActive]}>
              {CATEGORY_LABELS[cat]}
            </Text>
          </Pressable>
        ))}
      </View>

      <Pressable onPress={pickImage} style={styles.uploadBox}>
        {image ? (
          <Image source={{ uri: image }} style={styles.uploadImage} />
        ) : (
          <View style={styles.uploadPlaceholder}>
            <Text style={styles.uploadEmoji}>📸</Text>
            <Text style={styles.uploadTitle}>Upload your photo</Text>
            <Text style={styles.uploadHint}>Tap to choose from gallery</Text>
          </View>
        )}
      </Pressable>

      <Text style={styles.label}>Style preferences (optional)</Text>
      <TextInput
        value={preferences}
        onChangeText={setPreferences}
        placeholder="e.g. low-maintenance, warm tones, outdoor wedding..."
        placeholderTextColor={colors.mutedLight}
        multiline
        style={styles.textarea}
      />

      <Pressable
        onPress={handleAnalyze}
        disabled={loading}
        style={[styles.primaryButton, loading && styles.buttonDisabled]}
      >
        {loading ? (
          <ActivityIndicator color={colors.white} />
        ) : (
          <Text style={styles.primaryButtonText}>
            {image ? "Analyze & Get Recommendations" : "Get AI Recommendations"}
          </Text>
        )}
      </Pressable>

      {!hasResults && (
        <>
          <Text style={styles.sectionTitle}>Popular {CATEGORY_LABELS[category]}</Text>
          <View style={styles.catalogGrid}>
            {catalogLooks.map((look) => (
              <View key={look.id} style={styles.catalogCard}>
                <Image source={{ uri: look.imageUrl }} style={styles.catalogImage} />
                <Text style={styles.catalogName}>{look.name}</Text>
              </View>
            ))}
          </View>
        </>
      )}

      {hasResults && analysis && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Your Beauty Profile</Text>
          <Text style={styles.profileLine}>Face: {analysis.faceShape}</Text>
          <Text style={styles.profileLine}>Skin: {analysis.skinTone}</Text>
          <Text style={styles.profileLine}>Hair: {analysis.hairType}</Text>
          <Text style={styles.summary}>{analysis.summary}</Text>
        </View>
      )}

      {hasResults && !image && (
        <Text style={styles.warning}>
          Upload your photo to try these looks on your face.
        </Text>
      )}

      {hasResults &&
        recommendations.map((rec, i) => (
          <View key={rec.title} style={styles.card}>
            <View style={styles.recHeader}>
              <View>
                <Text style={styles.pickBadge}>#{i + 1} Pick</Text>
                <Text style={styles.recTitle}>{rec.title}</Text>
              </View>
              {!previewsByTitle[rec.title] && (
                <Pressable
                  onPress={() => handlePreview(rec)}
                  disabled={!image || !!generatingTitle}
                  style={styles.previewButton}
                >
                  <Text style={styles.previewButtonText}>
                    {generatingTitle === rec.title ? "Applying..." : "Try on My Face"}
                  </Text>
                </Pressable>
              )}
            </View>

            {generatingTitle === rec.title && (
              <ActivityIndicator color={colors.rose600} style={{ marginBottom: 12 }} />
            )}

            {previewsByTitle[rec.title] && (
              <Image source={{ uri: previewsByTitle[rec.title] }} style={styles.previewImage} />
            )}

            <Text style={styles.recDesc}>{rec.description}</Text>
            <Text style={styles.whyLabel}>Why it works for you</Text>
            <Text style={styles.whyText}>{rec.whyItWorks}</Text>
          </View>
        ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, paddingBottom: 40 },
  heading: { fontSize: 24, fontWeight: "700", color: colors.rose950, marginBottom: 6 },
  subheading: { fontSize: 14, color: colors.muted, marginBottom: 20 },
  tabs: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 16 },
  tab: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: colors.white,
  },
  tabActive: { backgroundColor: colors.rose600 },
  tabText: { fontSize: 13, color: colors.rose700, fontWeight: "500" },
  tabTextActive: { color: colors.white },
  uploadBox: {
    borderWidth: 2,
    borderStyle: "dashed",
    borderColor: colors.rose200,
    borderRadius: 16,
    overflow: "hidden",
    marginBottom: 16,
    minHeight: 220,
    backgroundColor: colors.rose50,
  },
  uploadImage: { width: "100%", height: 280 },
  uploadPlaceholder: { alignItems: "center", justifyContent: "center", padding: 40 },
  uploadEmoji: { fontSize: 40, marginBottom: 8 },
  uploadTitle: { fontSize: 16, fontWeight: "600", color: colors.rose950 },
  uploadHint: { fontSize: 13, color: colors.mutedLight, marginTop: 4 },
  label: { fontSize: 13, fontWeight: "600", color: colors.rose950, marginBottom: 6 },
  textarea: {
    borderWidth: 1,
    borderColor: colors.rose200,
    borderRadius: 12,
    padding: 12,
    minHeight: 80,
    textAlignVertical: "top",
    marginBottom: 16,
    backgroundColor: colors.white,
    color: colors.rose950,
  },
  primaryButton: {
    backgroundColor: colors.rose600,
    paddingVertical: 14,
    borderRadius: 28,
    alignItems: "center",
    marginBottom: 24,
  },
  buttonDisabled: { opacity: 0.6 },
  primaryButtonText: { color: colors.white, fontWeight: "600" },
  sectionTitle: { fontSize: 17, fontWeight: "600", color: colors.rose950, marginBottom: 12 },
  catalogGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  catalogCard: {
    width: "47%",
    backgroundColor: colors.white,
    borderRadius: 12,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colors.rose100,
  },
  catalogImage: { width: "100%", height: 140 },
  catalogName: { padding: 8, fontSize: 13, fontWeight: "600", color: colors.rose950 },
  card: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: colors.rose100,
  },
  cardTitle: { fontSize: 17, fontWeight: "600", color: colors.rose950, marginBottom: 10 },
  profileLine: { fontSize: 13, color: colors.muted, marginBottom: 4 },
  summary: { fontSize: 13, color: colors.muted, marginTop: 8, lineHeight: 20 },
  warning: {
    backgroundColor: "#fffbeb",
    color: "#92400e",
    padding: 12,
    borderRadius: 12,
    marginBottom: 14,
    fontSize: 13,
  },
  recHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", gap: 8 },
  pickBadge: { fontSize: 11, color: colors.rose600, fontWeight: "600", marginBottom: 4 },
  recTitle: { fontSize: 17, fontWeight: "600", color: colors.rose950 },
  previewButton: {
    backgroundColor: colors.rose50,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  previewButtonText: { fontSize: 11, color: colors.rose600, fontWeight: "600" },
  previewImage: { width: "100%", height: 280, borderRadius: 12, marginVertical: 12 },
  recDesc: { fontSize: 13, color: colors.muted, lineHeight: 20, marginBottom: 10 },
  whyLabel: { fontSize: 11, fontWeight: "600", color: colors.rose600, marginBottom: 4 },
  whyText: { fontSize: 13, color: colors.muted, lineHeight: 18 },
});
