import { useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Image,
  TextInput,
  Modal,
  Alert,
} from "react-native";
import {
  SALON_PROFESSIONALS,
  type LookCategory,
  type SalonProfessional,
} from "@glamora/shared";
import { bookAppointment } from "../../lib/api";
import { colors } from "../../lib/theme";

const FILTERS: { value: LookCategory | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "hairstyle", label: "Hair" },
  { value: "makeup", label: "Makeup" },
  { value: "bridal", label: "Bridal" },
];

export default function SalonsScreen() {
  const [filter, setFilter] = useState<LookCategory | "all">("all");
  const [search, setSearch] = useState("");
  const [bookingPro, setBookingPro] = useState<SalonProfessional | null>(null);
  const [service, setService] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);

  const filtered = useMemo(() => {
    return SALON_PROFESSIONALS.filter((pro) => {
      const matchesFilter = filter === "all" || pro.specialties.includes(filter);
      const q = search.toLowerCase();
      const matchesSearch =
        !q ||
        pro.name.toLowerCase().includes(q) ||
        pro.salon.toLowerCase().includes(q) ||
        pro.location.toLowerCase().includes(q);
      return matchesFilter && matchesSearch;
    });
  }, [filter, search]);

  const submitBooking = async () => {
    if (!bookingPro || !service || !date || !time) {
      Alert.alert("Missing info", "Please fill in service, date, and time.");
      return;
    }

    setLoading(true);
    try {
      const res = await bookAppointment({
        professionalId: bookingPro.id,
        service,
        date,
        time,
        notes,
      });
      setBookingPro(null);
      Alert.alert("Booking Confirmed", res.message);
    } catch (err) {
      Alert.alert("Booking failed", err instanceof Error ? err.message : "Try again");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.heading}>Find Beauty Professionals</Text>
      <Text style={styles.subheading}>
        Book your try-on look with verified stylists near you
      </Text>

      <TextInput
        value={search}
        onChangeText={setSearch}
        placeholder="Search name, salon, location..."
        placeholderTextColor={colors.mutedLight}
        style={styles.search}
      />

      <View style={styles.filters}>
        {FILTERS.map((f) => (
          <Pressable
            key={f.value}
            onPress={() => setFilter(f.value)}
            style={[styles.filterChip, filter === f.value && styles.filterChipActive]}
          >
            <Text style={[styles.filterText, filter === f.value && styles.filterTextActive]}>
              {f.label}
            </Text>
          </Pressable>
        ))}
      </View>

      {filtered.map((pro) => (
        <View key={pro.id} style={styles.card}>
          <View style={styles.cardHeader}>
            <Image source={{ uri: pro.imageUrl }} style={styles.avatar} />
            <View style={styles.cardInfo}>
              <Text style={styles.name}>{pro.name}</Text>
              <Text style={styles.title}>{pro.title}</Text>
              <Text style={styles.location}>{pro.salon} · {pro.location}</Text>
            </View>
            <View>
              <Text style={styles.rating}>{pro.rating} ★</Text>
              <Text style={styles.reviews}>({pro.reviewCount})</Text>
            </View>
          </View>
          <Text style={styles.price}>{pro.priceRange}</Text>
          <Pressable style={styles.bookButton} onPress={() => setBookingPro(pro)}>
            <Text style={styles.bookButtonText}>Book Now</Text>
          </Pressable>
        </View>
      ))}

      <Modal visible={!!bookingPro} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <ScrollView contentContainerStyle={styles.modalContent}>
            <Text style={styles.modalTitle}>Book Appointment</Text>
            {bookingPro && (
              <>
                <Text style={styles.modalPro}>{bookingPro.name} — {bookingPro.salon}</Text>
                <Text style={styles.label}>Service</Text>
                <View style={styles.chipRow}>
                  {bookingPro.services.map((s) => (
                    <Pressable
                      key={s}
                      onPress={() => setService(s)}
                      style={[styles.chip, service === s && styles.chipActive]}
                    >
                      <Text style={[styles.chipText, service === s && styles.chipTextActive]}>{s}</Text>
                    </Pressable>
                  ))}
                </View>
                <Text style={styles.label}>Date (YYYY-MM-DD)</Text>
                <TextInput value={date} onChangeText={setDate} style={styles.input} placeholder="2026-07-15" />
                <Text style={styles.label}>Time</Text>
                <View style={styles.chipRow}>
                  {bookingPro.availableSlots.map((slot) => (
                    <Pressable
                      key={slot}
                      onPress={() => setTime(slot)}
                      style={[styles.chip, time === slot && styles.chipActive]}
                    >
                      <Text style={[styles.chipText, time === slot && styles.chipTextActive]}>{slot}</Text>
                    </Pressable>
                  ))}
                </View>
                <Text style={styles.label}>Notes</Text>
                <TextInput
                  value={notes}
                  onChangeText={setNotes}
                  multiline
                  style={[styles.input, { minHeight: 80 }]}
                  placeholder="Describe the look you want..."
                />
                <Pressable
                  onPress={submitBooking}
                  disabled={loading}
                  style={[styles.bookButton, { marginTop: 16 }]}
                >
                  <Text style={styles.bookButtonText}>
                    {loading ? "Confirming..." : "Confirm Booking"}
                  </Text>
                </Pressable>
                <Pressable onPress={() => setBookingPro(null)} style={styles.cancelButton}>
                  <Text style={styles.cancelText}>Cancel</Text>
                </Pressable>
              </>
            )}
          </ScrollView>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, paddingBottom: 40 },
  heading: { fontSize: 24, fontWeight: "700", color: colors.rose950, marginBottom: 6 },
  subheading: { fontSize: 14, color: colors.muted, marginBottom: 16 },
  search: {
    borderWidth: 1,
    borderColor: colors.rose200,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    backgroundColor: colors.white,
    color: colors.rose950,
  },
  filters: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 16 },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: colors.white,
  },
  filterChipActive: { backgroundColor: colors.rose600 },
  filterText: { fontSize: 13, color: colors.rose700 },
  filterTextActive: { color: colors.white, fontWeight: "600" },
  card: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.rose100,
  },
  cardHeader: { flexDirection: "row", gap: 12, marginBottom: 12 },
  avatar: { width: 56, height: 56, borderRadius: 28 },
  cardInfo: { flex: 1 },
  name: { fontSize: 16, fontWeight: "600", color: colors.rose950 },
  title: { fontSize: 13, color: colors.rose600 },
  location: { fontSize: 12, color: colors.mutedLight },
  rating: { fontSize: 14, fontWeight: "600", color: colors.rose950, textAlign: "right" },
  reviews: { fontSize: 11, color: colors.mutedLight, textAlign: "right" },
  price: { fontSize: 13, color: colors.muted, marginBottom: 12 },
  bookButton: {
    backgroundColor: colors.rose600,
    paddingVertical: 12,
    borderRadius: 24,
    alignItems: "center",
  },
  bookButtonText: { color: colors.white, fontWeight: "600" },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    maxHeight: "85%",
  },
  modalTitle: { fontSize: 20, fontWeight: "700", color: colors.rose950, marginBottom: 8 },
  modalPro: { fontSize: 14, color: colors.muted, marginBottom: 16 },
  label: { fontSize: 13, fontWeight: "600", color: colors.rose950, marginBottom: 8, marginTop: 8 },
  input: {
    borderWidth: 1,
    borderColor: colors.rose200,
    borderRadius: 12,
    padding: 12,
    backgroundColor: colors.white,
    color: colors.rose950,
  },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    borderWidth: 1,
    borderColor: colors.rose200,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  chipActive: { backgroundColor: colors.rose600, borderColor: colors.rose600 },
  chipText: { fontSize: 12, color: colors.rose700 },
  chipTextActive: { color: colors.white },
  cancelButton: { alignItems: "center", padding: 16 },
  cancelText: { color: colors.muted, fontSize: 14 },
});
