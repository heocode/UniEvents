import { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { getEvent, getEventParticipants, setParticipantAttendance } from "../api/events.api";
import type { EventDetails, EventParticipant, UserEventStatus } from "../types";
import { colors } from "../theme/colors";
import StudentIcon from "../../assets/icons/student.svg";
import { useSheetGestureProtection } from "../sheet/SheetGestures";

interface EventParticipantsProps {
    eventId: number;
    userId: number;
    query: string;
    onEventLoaded: (event: EventDetails) => void;
    onAttendanceChanged: () => void;
    onBusyChange: (busy: boolean) => void;
}

const statusLabels: Record<UserEventStatus, string> = {
    ORGANIZER: "Organizer",
    JOINED: "Joined",
    ATTENDED: "Attended",
    MISSED: "Missed",
    CANCELLED: "Cancelled",
    NOT_REGISTERED: "Not registered",
};

export default function EventParticipants({
    eventId, userId, query, onEventLoaded, onAttendanceChanged, onBusyChange,
}: EventParticipantsProps) {
    const protectGesture = useSheetGestureProtection();
    const [participants, setParticipants] = useState<EventParticipant[]>([]);
    const [event, setEvent] = useState<EventDetails | null>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [loadError, setLoadError] = useState("");
    const [actionError, setActionError] = useState("");
    const [pendingId, setPendingId] = useState<number | null>(null);
    const requestInProgress = useRef(false);
    const refreshInProgress = useRef(false);
    const mounted = useRef(false);

    const load = useCallback(() => Promise.all([
        getEventParticipants(eventId),
        getEvent(eventId, userId),
    ])
        .then(([people, details]) => {
            if (!mounted.current) return false;
            setParticipants(people);
            setEvent(details);
            setLoadError("");
            onEventLoaded(details);
            return true;
        })
        .catch((error: unknown) => {
            if (mounted.current) {
                setLoadError(error instanceof Error ? error.message : "Unable to load participants");
            }
            return false;
        })
        .finally(() => {
            if (mounted.current) setLoading(false);
        }), [eventId, userId, onEventLoaded]);

    useEffect(() => {
        mounted.current = true;
        load();
        return () => { mounted.current = false; };
    }, [load]);

    async function handleRefresh() {
        if (requestInProgress.current || refreshInProgress.current) return;
        refreshInProgress.current = true;
        setRefreshing(true);
        setActionError("");
        try {
            await load();
        } finally {
            refreshInProgress.current = false;
            if (mounted.current) setRefreshing(false);
        }
    }

    const canManageAttendance = event?.USERSTATUS === "ORGANIZER" && event.EVENTSTATUS === "ONGOING";

    async function handleAttendance(participant: EventParticipant) {
        if (requestInProgress.current || refreshInProgress.current || loadError ||
            !canManageAttendance || participant.USERID === userId ||
            (participant.USERSTATUS !== "JOINED" && participant.USERSTATUS !== "ATTENDED")) return;

        requestInProgress.current = true;
        setPendingId(participant.USERID);
        setActionError("");
        onBusyChange(true);
        let attendanceChanged = false;
        try {
            await setParticipantAttendance(eventId, userId, participant.USERID, participant.USERSTATUS !== "ATTENDED");
            attendanceChanged = true;
        } catch (error) {
            if (mounted.current) {
                setActionError(error instanceof Error ? error.message : "Unable to update attendance");
            }
        }

        try {
            // Reload after either result: Oracle may have advanced the event status.
            await load();
        } finally {
            requestInProgress.current = false;
            if (mounted.current) setPendingId(null);
            onBusyChange(false);
        }
        if (attendanceChanged) onAttendanceChanged();
    }

    if (loading) return <View style={styles.center}><ActivityIndicator color={colors.primary} /></View>;
    if (!event) return (
        <View style={styles.center}>
            <Text style={styles.error} accessibilityRole="alert">{loadError}</Text>
            <Pressable onPress={handleRefresh} disabled={refreshing} accessibilityRole="button">
                <Text style={styles.retry}>{refreshing ? "Loading..." : "Try again"}</Text>
            </Pressable>
        </View>
    );

    const search = query.trim().toLocaleLowerCase();
    const filtered = participants.filter((participant) =>
        [participant.FIRSTNAME, participant.LASTNAME, participant.UNIVERSITYNAME]
            .filter(Boolean).join(" ").toLocaleLowerCase().includes(search),
    );

    return (
        <View style={styles.container}>
            {!!actionError && <Text style={styles.error} accessibilityRole="alert">{actionError}</Text>}
            {!!loadError && (
                <View style={styles.refreshError}>
                    <Text style={styles.error} accessibilityRole="alert">{loadError}</Text>
                    <Pressable onPress={handleRefresh} disabled={refreshing || pendingId !== null} accessibilityRole="button">
                        <Text style={styles.retry}>Try again</Text>
                    </Pressable>
                </View>
            )}
            <FlatList
                onTouchStart={protectGesture}
                data={filtered}
                keyExtractor={(item) => String(item.USERID)}
                contentContainerStyle={styles.list}
                refreshing={refreshing}
                onRefresh={handleRefresh}
                keyboardShouldPersistTaps="handled"
                keyboardDismissMode="on-drag"
                ListEmptyComponent={<Text style={styles.empty}>{search ? "No participants found" : "No participants yet"}</Text>}
                renderItem={({ item }) => {
                    const attended = item.USERSTATUS === "ATTENDED";
                    const editable = canManageAttendance && item.USERID !== userId &&
                        (item.USERSTATUS === "JOINED" || attended);
                    const name = [item.FIRSTNAME, item.LASTNAME].filter(Boolean).join(" ");
                    return (
                        <View style={styles.row}>
                            <StudentIcon width={48} height={48} />
                            <View style={styles.person}>
                                <Text style={styles.name}>{name}</Text>
                                <Text style={styles.secondary}>{item.UNIVERSITYNAME}</Text>
                            </View>
                            {editable ? (
                                <Pressable
                                    style={[styles.attendanceButton, attended && styles.attendedButton]}
                                    hitSlop={8}
                                    disabled={pendingId !== null || refreshing || !!loadError}
                                    onPress={() => handleAttendance(item)}
                                    accessibilityRole="button"
                                    accessibilityLabel={`${attended ? "Undo attendance for" : "Check in"} ${name}`}
                                    accessibilityState={{ disabled: pendingId !== null || refreshing || !!loadError, busy: pendingId === item.USERID }}
                                >
                                    {pendingId === item.USERID ? <ActivityIndicator color={colors.white} size="small" /> : (
                                        <Text style={styles.buttonText}>{attended ? "Attended" : "Check In"}</Text>
                                    )}
                                </Pressable>
                            ) : (
                                <Text style={[styles.status, attended && styles.attended, item.USERSTATUS === "MISSED" && styles.missed]}>
                                    {statusLabels[item.USERSTATUS]}
                                </Text>
                            )}
                        </View>
                    );
                }}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    center: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12 },
    list: { paddingBottom: 24, gap: 1 },
    row: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 16, paddingVertical: 14, minHeight: 76, backgroundColor: colors.white },
    person: { flex: 1, gap: 4 },
    name: { fontSize: 17, color: colors.text, fontWeight: "600" },
    secondary: { fontSize: 14, color: colors.textSecondary },
    status: { fontSize: 13, color: colors.textSecondary, flexShrink: 1 },
    attended: { color: colors.success },
    missed: { color: colors.danger },
    attendanceButton: { minWidth: 84, minHeight: 28, paddingHorizontal: 12, paddingVertical: 4, borderRadius: 16, backgroundColor: colors.secondary, alignItems: "center", justifyContent: "center" },
    attendedButton: { backgroundColor: colors.success },
    buttonText: { fontSize: 13, fontWeight: "600", color: colors.white },
    error: { color: colors.danger, textAlign: "center", paddingHorizontal: 16, paddingVertical: 8 },
    refreshError: { alignItems: "center" },
    retry: { color: colors.primary, padding: 12, fontSize: 16 },
    empty: { textAlign: "center", color: colors.textSecondary, padding: 24 },
});
