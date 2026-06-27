import { Link } from "expo-router";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
} from "react-native";
import { colors } from "../../lib/theme";

const features = [
  {
    icon: "✨",
    title: "AI Virtual Try-On",
    description:
      "Upload your photo and get personalized hairstyle, makeup, and bridal recommendations.",
  },
  {
    icon: "💄",
    title: "Smart Recommendations",
    description:
      "OpenAI analyzes your features to suggest looks that truly complement you.",
  },
  {
    icon: "📅",
    title: "Book Instantly",
    description:
      "Connect with beauty professionals and book your appointment in seconds.",
  },
];

const categories = [
  { title: "Hairstyles", emoji: "💇‍♀️", href: "/studio?category=hairstyle" },
  { title: "Makeup", emoji: "💋", href: "/studio?category=makeup" },
  { title: "Bridal Looks", emoji: "👰", href: "/studio?category=bridal" },
];

export default function HomeScreen() {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>AI-Powered Beauty Platform</Text>
        </View>
        <Text style={styles.title}>
          Try your perfect look{" "}
          <Text style={styles.titleAccent}>before you book</Text>
        </Text>
        <Text style={styles.subtitle}>
          Virtually try hairstyles, makeup, and bridal looks with AI — then book
          directly with beauty professionals.
        </Text>
        <Link href="/studio" asChild>
          <Pressable style={styles.primaryButton}>
            <Text style={styles.primaryButtonText}>Start Virtual Try-On</Text>
          </Pressable>
        </Link>
        <Link href="/salons" asChild>
          <Pressable style={styles.secondaryButton}>
            <Text style={styles.secondaryButtonText}>Find a Professional</Text>
          </Pressable>
        </Link>
      </View>

      <Text style={styles.sectionTitle}>Why VelvaLook AI?</Text>
      {features.map((f) => (
        <View key={f.title} style={styles.card}>
          <Text style={styles.cardIcon}>{f.icon}</Text>
          <Text style={styles.cardTitle}>{f.title}</Text>
          <Text style={styles.cardText}>{f.description}</Text>
        </View>
      ))}

      <Text style={styles.sectionTitle}>Explore Categories</Text>
      <View style={styles.categoryRow}>
        {categories.map((cat) => (
          <Link key={cat.title} href={cat.href as "/studio"} asChild>
            <Pressable style={styles.categoryCard}>
              <Text style={styles.categoryEmoji}>{cat.emoji}</Text>
              <Text style={styles.categoryTitle}>{cat.title}</Text>
            </Pressable>
          </Link>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, paddingBottom: 40 },
  hero: {
    backgroundColor: colors.rose50,
    borderRadius: 24,
    padding: 24,
    marginBottom: 28,
  },
  badge: {
    alignSelf: "flex-start",
    backgroundColor: colors.rose100,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 16,
  },
  badgeText: { color: colors.rose600, fontSize: 12, fontWeight: "600" },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: colors.rose950,
    lineHeight: 36,
    marginBottom: 12,
  },
  titleAccent: { color: colors.rose600 },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.muted,
    marginBottom: 20,
  },
  primaryButton: {
    backgroundColor: colors.rose600,
    paddingVertical: 14,
    borderRadius: 28,
    alignItems: "center",
    marginBottom: 10,
  },
  primaryButtonText: { color: colors.white, fontWeight: "600", fontSize: 15 },
  secondaryButton: {
    borderWidth: 1,
    borderColor: colors.rose200,
    backgroundColor: colors.white,
    paddingVertical: 14,
    borderRadius: 28,
    alignItems: "center",
  },
  secondaryButtonText: { color: colors.rose700, fontWeight: "600", fontSize: 15 },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: colors.rose950,
    marginBottom: 14,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.rose100,
  },
  cardIcon: { fontSize: 28, marginBottom: 8 },
  cardTitle: { fontSize: 16, fontWeight: "600", color: colors.rose950, marginBottom: 4 },
  cardText: { fontSize: 13, lineHeight: 20, color: colors.muted },
  categoryRow: { flexDirection: "row", gap: 10 },
  categoryCard: {
    flex: 1,
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 14,
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.rose100,
  },
  categoryEmoji: { fontSize: 28, marginBottom: 6 },
  categoryTitle: { fontSize: 12, fontWeight: "600", color: colors.rose950, textAlign: "center" },
});
