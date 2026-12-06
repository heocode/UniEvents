import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { getEventParticipants } from "../api/events.api";
import type { EventParticipant } from "../types";
import { colors } from "../theme/colors";
import StudentIcon from "../../assets/icons/student.svg";

export default function EventParticipants({ eventId }: { eventId: number }) {
    const [participants, setParticipants] = useState<EventParticipant[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const load = useCallback(() => getEventParticipants(eventId)
        .then((result) => {
            setParticipants(result);
            setError("");
        })
        .catch((error: unknown) => setError(error instanceof Error ? error.message : "Unable to load participants"))
        .finally(() => setLoading(false)), [eventId]);

    useEffect(() => { load(); }, [load]);

    if (loading) return <View style={styles.center}><ActivityIndicator color={colors.primary} /></View>;
    if (error) return (
        <View style={styles.center}>
            <Text style={styles.error}>{error}</Text>
            <Pressable onPress={() => { setLoading(true); load(); }} accessibilityRole="button">
                <Text style={styles.retry}>Try again</Text>
            </Pressable>
        </View>
    );

    return (
        <FlatList
            data={participants}
            keyExtractor={(item) => String(item.USERID)}
            contentContainerStyle={styles.list}
            ListEmptyComponent={<Text style={styles.empty}>No participants yet</Text>}
            renderItem={({ item }) => (
                <View style={styles.row}>
                    <StudentIcon width={42} height={42} />
                    <View style={styles.person}>
                        <Text style={styles.name}>{[item.FIRSTNAME, item.LASTNAME].filter(Boolean).join(" ")}</Text>
                        <Text style={styles.secondary}>{item.UNIVERSITYNAME}</Text>
                    </View>
                    <Text style={styles.status}>{item.USERSTATUS.toLowerCase()}</Text>
                </View>
            )}
        />
    );
}

const styles = StyleSheet.create({
    center: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12 },
    list: { paddingBottom: 24, gap: 1 },
    row: { flexDirection: "row", alignItems: "center", gap: 10, padding: 12, backgroundColor: colors.white },
    person: { flex: 1, gap: 4 },
    name: { fontSize: 17, color: colors.text, fontWeight: "500" },
    secondary: { fontSize: 12, color: colors.textSecondary },
    status: { fontSize: 12, color: colors.primary, textTransform: "capitalize" },
    error: { color: colors.danger, textAlign: "center" },
    retry: { color: colors.primary, padding: 12, fontSize: 16 },
    empty: { textAlign: "center", color: colors.textSecondary, padding: 24 },
});
