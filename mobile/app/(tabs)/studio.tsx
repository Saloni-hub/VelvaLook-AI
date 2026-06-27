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
  MAX_USER_PHOTOS,
  getTryOnLabel,
  type AnalysisResult,
  type LookCategory,
  type StyleRecommendation,
} from "@glamora/shared";
import { analyzePhoto, generatePreview, getRecommendations } from "../../lib/api";
import { colors } from "../../lib/theme";

const CATEGORIES: LookCategory[] = ["hairstyle", "makeup", "bridal", "hair-color", "nails"];

export default function StudioScreen() {
  const params = useLocalSearchParams<{ category?: string }>();
  const initialCategory =
    CATEGORIES.includes(params.category as LookCategory)
      ? (params.category as LookCategory)
      : "hairstyle";

  const [category, setCategory] = useState<LookCategory>(initialCategory);
  const [images, setImages] = useState<string[]>([]);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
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
      allowsMultipleSelection: true,
      selectionLimit: MAX_USER_PHOTOS - images.length,
    });

    if (!result.canceled && result.assets.length > 0) {
      const added = result.assets
        .filter((a) => a.base64)
        .map((a) => `data:${a.mimeType ?? "image/jpeg"};base64,${a.base64}`);
      setImages((prev) => [...prev, ...added].slice(0, MAX_USER_PHOTOS));
    }
  }, [images.length]);

  const removeImage = useCallback((index: number) => {
    setImages((prev) => {
      const next = prev.filter((_, i) => i !== index);
      setActiveImageIndex((current) => {
        if (next.length === 0) return 0;
        if (current >= next.length) return next.length - 1;
        if (current > index) return current - 1;
        return current;
      });
      return next;
    });
  }, []);

  const handleAnalyze = useCallback(async () => {
    setLoading(true);
    setAnalysis(null);
    setRecommendations([]);
    setPreviewsByTitle({});

    try {
      let analysisData: AnalysisResult | null = null;

      if (images.length > 0) {
        const res = await analyzePhoto(images, category);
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
  }, [images, category, preferences]);

  const handlePreview = useCallback(
    async (rec: StyleRecommendation) => {
      if (images.length === 0) {
        Alert.alert("Photo required", "Upload at least one photo first.");
        return;
      }

      setGeneratingTitle(rec.title);
      try {
        const res = await generatePreview(
          rec.title,
          category,
          rec.description,
          images,
          activeImageIndex
        );
        setPreviewsByTitle((prev) => ({ ...prev, [rec.title]: res.imageUrl }));
      } catch (err) {
        Alert.alert("Preview failed", err instanceof Error ? err.message : "Could not generate preview");
      } finally {
        setGeneratingTitle(null);
      }
    },
    [images, activeImageIndex, category]
  );

  const previewIndex = Math.min(activeImageIndex, Math.max(images.length - 1, 0));
  const tryOnLabel = getTryOnLabel(category);

  const catalogLooks = LOOK_CATALOG.filter((l) => l.category === category);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.heading}>Virtual Try-On Studio</Text>
      <Text style={styles.subheading}>
        Upload your photos, pick a category, and let AI find your perfect look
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
        {images.length > 0 ? (
          <Image source={{ uri: images[previewIndex] }} style={styles.uploadImage} />
        ) : (
          <View style={styles.uploadPlaceholder}>
            <Text style={styles.uploadEmoji}>📸</Text>
            <Text style={styles.uploadTitle}>Upload your photos</Text>
            <Text style={styles.uploadHint}>Tap to choose one or more from gallery</Text>
          </View>
        )}
      </Pressable>

      {images.length > 0 && (
        <View style={styles.thumbRow}>
          {images.map((uri, i) => (
            <View key={`${i}-${uri.slice(0, 20)}`} style={styles.thumbWrap}>
              <Pressable onPress={() => setActiveImageIndex(i)}>
                <Image
                  source={{ uri }}
                  style={[styles.thumb, i === previewIndex && styles.thumbActive]}
                />
              </Pressable>
              <Pressable onPress={() => removeImage(i)} style={styles.thumbRemove}>
                <Text style={styles.thumbRemoveText}>×</Text>
              </Pressable>
            </View>
          ))}
          {images.length < MAX_USER_PHOTOS && (
            <Pressable onPress={pickImage} style={styles.addThumb}>
              <Text style={styles.addThumbText}>+</Text>
            </Pressable>
          )}
        </View>
      )}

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
            {images.length > 0 ? "Analyze & Get Recommendations" : "Get AI Recommendations"}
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

      {hasResults && images.length === 0 && (
        <Text style={styles.warning}>
          Upload photos to try these looks on your photo.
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
                  disabled={images.length === 0 || !!generatingTitle}
                  style={styles.previewButton}
                >
                  <Text style={styles.previewButtonText}>
                    {generatingTitle === rec.title ? "Applying..." : tryOnLabel}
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
  thumbRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 16 },
  thumbWrap: { position: "relative" },
  thumb: {
    width: 56,
    height: 56,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: colors.rose100,
  },
  thumbActive: { borderColor: colors.rose600 },
  thumbRemove: {
    position: "absolute",
    top: -6,
    right: -6,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.rose600,
    alignItems: "center",
    justifyContent: "center",
  },
  thumbRemoveText: { color: colors.white, fontSize: 14, lineHeight: 16 },
  addThumb: {
    width: 56,
    height: 56,
    borderRadius: 8,
    borderWidth: 2,
    borderStyle: "dashed",
    borderColor: colors.rose200,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.rose50,
  },
  addThumbText: { fontSize: 24, color: colors.rose400 },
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
