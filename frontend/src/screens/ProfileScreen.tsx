import { useCallback, useEffect, useRef, useState } from "react";
import {
    ActivityIndicator, Alert, Animated, Pressable, StyleSheet, Text, TextInput, View,
} from "react-native";
import { getUser } from "../api/users.api";
import { getProfileEvents, joinEvent, leaveEvent, type ProfileEventGroups, type ProfileEventTab } from "../api/events.api";
import EventCard from "../components/EventCard";
import type { Event, EventStatus, User, UserProfile } from "../types";
import { colors } from "../theme/colors";
import StudentIcon from "../../assets/icons/student.svg";
import EditIcon from "../../assets/icons/edit.svg";
import BackIcon from "../../assets/icons/back.svg";
import FilterIcon from "../../assets/icons/filter.svg";
import SearchIcon from "../../assets/icons/search.svg";

interface ProfileScreenProps {
    user: User;
    profileUserId?: number;
    refreshKey?: number;
    onLogout?: () => void;
    onBack?: () => void;
    onOpenEvent: (event: Event) => void;
    onChanged: () => void;
}

const tabLabels: Record<ProfileEventTab, string> = {
    created: "Created", joined: "Joined", archived: "Archive",
};
const filters: (EventStatus | "ALL")[] = ["ALL", "UPCOMING", "ONGOING", "COMPLETED"];
const filterLabels = { ALL: "All", UPCOMING: "Upcoming", ONGOING: "Ongoing", COMPLETED: "Ended" };

function formatBirthday(value: string | null): string {
    if (!value) return "Not specified";
    // Birthdays are calendar dates; don't shift the API date to the device's time zone.
    return new Date(value).toLocaleDateString("en-GB", {
        day: "2-digit", month: "long", year: "numeric", timeZone: "UTC",
    });
}

export default function ProfileScreen({
    user, profileUserId = user.USERID, refreshKey = 0, onLogout, onBack, onOpenEvent, onChanged,
}: ProfileScreenProps) {
    const ownProfile = profileUserId === user.USERID;
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [profileError, setProfileError] = useState("");
    const [events, setEvents] = useState<ProfileEventGroups>({ created: [], joined: [], archived: [] });
    const [eventsLoading, setEventsLoading] = useState(true);
    const [eventsError, setEventsError] = useState("");
    const [refreshing, setRefreshing] = useState(false);
    const [tab, setTab] = useState<ProfileEventTab>("created");
    const [query, setQuery] = useState("");
    const [searchOpen, setSearchOpen] = useState(false);
    const [filterOpen, setFilterOpen] = useState(false);
    const [statusFilter, setStatusFilter] = useState<EventStatus | "ALL">("ALL");
    const [pendingId, setPendingId] = useState<number | null>(null);
    const [summaryHeight, setSummaryHeight] = useState(1);
    const [viewportHeight, setViewportHeight] = useState(0);
    const [scrollY] = useState(() => new Animated.Value(0));
    const mounted = useRef(false);
    const requestInProgress = useRef(false);
    const refreshInProgress = useRef(false);
    const profileRequest = useRef(0);
    const eventsRequest = useRef(0);

    const loadProfile = useCallback(() => {
        const requestId = ++profileRequest.current;
        return getUser(profileUserId)
        .then((result) => {
            if (mounted.current && requestId === profileRequest.current) { setProfile(result); setProfileError(""); }
        })
        .catch((error: unknown) => {
            if (mounted.current && requestId === profileRequest.current) setProfileError(error instanceof Error ? error.message : "Unable to load profile");
        });
    }, [profileUserId]);

    const loadEvents = useCallback(() => {
        const requestId = ++eventsRequest.current;
        return getProfileEvents(profileUserId, user.USERID)
        .then((result) => {
            if (mounted.current && requestId === eventsRequest.current) { setEvents(result); setEventsError(""); }
        })
        .catch((error: unknown) => {
            if (mounted.current && requestId === eventsRequest.current) setEventsError(error instanceof Error ? error.message : "Unable to load events");
        })
        .finally(() => { if (mounted.current && requestId === eventsRequest.current) setEventsLoading(false); });
    }, [profileUserId, user.USERID]);

    useEffect(() => {
        mounted.current = true;
        loadProfile();
        loadEvents();
        return () => { mounted.current = false; };
    }, [loadProfile, loadEvents, refreshKey]);

    async function handleRefresh() {
        if (requestInProgress.current || refreshInProgress.current) return;
        refreshInProgress.current = true;
        setRefreshing(true);
        try { await Promise.all([loadProfile(), loadEvents()]); }
        finally {
            refreshInProgress.current = false;
            if (mounted.current) setRefreshing(false);
        }
    }

    async function handleParticipation(event: Event, action: "join" | "leave") {
        if (requestInProgress.current || refreshInProgress.current) return;
        requestInProgress.current = true;
        setPendingId(event.EVENTID);
        let changed = false;
        try {
            if (action === "join") await joinEvent(event.EVENTID, user.USERID);
            else await leaveEvent(event.EVENTID, user.USERID);
            changed = true;
            await loadEvents();
        } catch (error) {
            Alert.alert("Unable to update registration", error instanceof Error ? error.message : "Please try again.");
        } finally {
            requestInProgress.current = false;
            if (mounted.current) setPendingId(null);
        }
        if (changed) onChanged();
    }

    if (!profile) return (
        <View style={styles.center}>
            {onBack && <Pressable onPress={onBack} accessibilityRole="button"><Text style={styles.retry}>Back</Text></Pressable>}
            {profileError ? (
                <>
                    <Text style={styles.error} accessibilityRole="alert">{profileError}</Text>
                    <Pressable onPress={loadProfile} accessibilityRole="button"><Text style={styles.retry}>Try again</Text></Pressable>
                </>
            ) : <ActivityIndicator color={colors.primary} size="large" />}
            {ownProfile && onLogout && <Pressable onPress={onLogout} accessibilityRole="button"><Text style={styles.retry}>Sign Out</Text></Pressable>}
        </View>
    );

    const name = [profile.FIRSTNAME, profile.LASTNAME].filter(Boolean).join(" ");
    const tabs: ProfileEventTab[] = ownProfile ? ["created", "joined", "archived"] : ["created", "joined"];
    const activeTab = ownProfile || tab !== "archived" ? tab : "created";
    const search = query.trim().toLocaleLowerCase();
    const visibleEvents = events[activeTab].filter((event) =>
        (statusFilter === "ALL" || event.EVENTSTATUS === statusFilter) &&
        [event.TITLE, event.CATEGORYNAME, event.ADDRESS].filter(Boolean).join(" ").toLocaleLowerCase().includes(search),
    );
    const rows = [
        ...(ownProfile ? [
            { label: "email", value: profile.EMAIL, private: true },
            { label: "student ID", value: profile.STUDENTID, private: true },
        ] : []),
        { label: "major", value: profile.MAJOR || "Not specified" },
        { label: "semester", value: profile.SEMESTER?.toString() || "Not specified" },
        { label: "birthday", value: formatBirthday(profile.DATEOFBIRTH) },
        { label: "bio", value: profile.BIO || "Not specified" },
    ];
    const compactHeight = scrollY.interpolate({
        inputRange: [Math.max(0, summaryHeight - 58), Math.max(1, summaryHeight)],
        outputRange: [0, 58], extrapolate: "clamp",
    });

    return (
        <Animated.SectionList<Event>
            style={styles.container}
            sections={[{ key: activeTab, data: visibleEvents }]}
            keyExtractor={(event) => String(event.EVENTID)}
            contentContainerStyle={[styles.listContent, { minHeight: summaryHeight + viewportHeight }]}
            onLayout={({ nativeEvent }) => setViewportHeight(nativeEvent.layout.height)}
            stickySectionHeadersEnabled
            refreshing={refreshing}
            onRefresh={handleRefresh}
            onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: false })}
            scrollEventThrottle={16}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            ListHeaderComponent={
                <View onLayout={({ nativeEvent }) => setSummaryHeight(nativeEvent.layout.height)} style={styles.summary}>
                    <View style={styles.hero}>
                        {onBack && <Pressable style={[styles.iconButton, styles.back]} onPress={onBack} accessibilityRole="button" accessibilityLabel="Back"><BackIcon width={24} height={24} /></Pressable>}
                        <View style={styles.avatar}><StudentIcon width={128} height={128} /></View>
                        {ownProfile && (
                            <Pressable style={[styles.iconButton, styles.edit]} disabled accessibilityRole="button" accessibilityLabel="Edit profile" accessibilityState={{ disabled: true }}>
                                <EditIcon width={25} height={25} />
                            </Pressable>
                        )}
                        <Text style={styles.name}>{name}</Text>
                        <Text style={styles.university}>{profile.UNIVERSITYNAME}</Text>
                    </View>
                    <View style={styles.details}>
                        {rows.map((row, index) => (
                            <View key={row.label} style={[styles.field, index > 0 && styles.divider]}>
                                <Text style={styles.label}>{row.label}</Text>
                                <Text style={[styles.value, "private" in row && styles.privateValue]}>{row.value}</Text>
                            </View>
                        ))}
                    </View>
                    {!!profileError && <Text style={styles.error} accessibilityRole="alert">{profileError}</Text>}
                </View>
            }
            renderSectionHeader={() => (
                <View style={styles.eventsHeader}>
                    <Animated.View style={[styles.compactHeader, { height: compactHeight }]}>
                        <View style={styles.compactRow}>
                            <Pressable
                                style={styles.compactButton}
                                onPress={onBack || (() => setFilterOpen(!filterOpen))}
                                accessibilityRole="button"
                                accessibilityLabel={onBack ? "Back" : "Filter profile events"}
                            >
                                {onBack ? <BackIcon width={24} height={24} /> : <FilterIcon width={24} height={24} />}
                            </Pressable>
                            <View style={styles.compactIdentity}>
                                <Text style={styles.compactName} numberOfLines={1}>{name}</Text>
                                <Text style={styles.compactUniversity} numberOfLines={1}>{profile.UNIVERSITYNAME}</Text>
                            </View>
                            <Pressable style={styles.compactButton} onPress={() => { setSearchOpen(!searchOpen); setQuery(""); }} accessibilityRole="button" accessibilityLabel="Search profile events">
                                <SearchIcon width={24} height={24} />
                            </Pressable>
                        </View>
                    </Animated.View>
                    <View style={styles.tabs}>
                        {tabs.map((item) => (
                            <Pressable key={item} onPress={() => setTab(item)} style={[styles.tab, activeTab === item && styles.activeTab]} accessibilityRole="tab" accessibilityState={{ selected: activeTab === item }}>
                                <Text style={[styles.tabText, activeTab === item && styles.activeTabText]}>{tabLabels[item]}</Text>
                            </Pressable>
                        ))}
                    </View>
                    {searchOpen && <TextInput style={styles.search} value={query} onChangeText={setQuery} placeholder="Search events" placeholderTextColor={colors.textSecondary} accessibilityLabel="Search events" autoCapitalize="none" autoCorrect={false} />}
                    {filterOpen && (
                        <View style={styles.filters}>
                            {filters.map((filter) => (
                                <Pressable key={filter} onPress={() => setStatusFilter(filter)} style={[styles.filter, statusFilter === filter && styles.activeTab]} accessibilityRole="button" accessibilityState={{ selected: statusFilter === filter }}>
                                    <Text style={[styles.filterText, statusFilter === filter && styles.activeTabText]}>{filterLabels[filter]}</Text>
                                </Pressable>
                            ))}
                        </View>
                    )}
                </View>
            )}
            renderItem={({ item }) => (
                <View style={styles.card}>
                    <EventCard
                        event={item}
                        variant="profile"
                        loading={pendingId === item.EVENTID}
                        onOpen={onOpenEvent}
                        onManage={onOpenEvent}
                        onJoin={(event) => handleParticipation(event, "join")}
                        onLeave={(event) => handleParticipation(event, "leave")}
                    />
                </View>
            )}
            renderSectionFooter={() => (
                <View>
                    {eventsLoading ? <ActivityIndicator style={styles.feedback} color={colors.primary} /> : eventsError ? (
                        <View style={styles.feedback}>
                            <Text style={styles.error} accessibilityRole="alert">{eventsError}</Text>
                            <Pressable onPress={loadEvents} accessibilityRole="button"><Text style={styles.retry}>Try again</Text></Pressable>
                        </View>
                    ) : visibleEvents.length === 0 && <Text style={styles.empty}>{search || statusFilter !== "ALL" ? "No matching events" : "No events yet"}</Text>}
                    {ownProfile && onLogout && <Pressable style={styles.signOut} onPress={onLogout} accessibilityRole="button"><Text style={styles.signOutText}>Sign Out</Text></Pressable>}
                </View>
            )}
        />
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    center: { flex: 1, justifyContent: "center", alignItems: "center", padding: 24, gap: 12, backgroundColor: colors.background },
    listContent: { paddingBottom: 120 },
    summary: { paddingBottom: 16 },
    hero: { alignItems: "center", paddingHorizontal: 60, paddingTop: 16, paddingBottom: 20, gap: 6 },
    avatar: { width: 128, height: 128, borderRadius: 64, backgroundColor: colors.white, alignItems: "center", justifyContent: "center", marginBottom: 6 },
    name: { fontSize: 26, fontWeight: "600", color: colors.text, textAlign: "center" },
    university: { fontSize: 20, color: colors.textSecondary, textAlign: "center" },
    iconButton: { width: 46, height: 46, borderRadius: 23, backgroundColor: colors.secondary, alignItems: "center", justifyContent: "center", position: "absolute", top: 16 },
    edit: { right: 16, opacity: 0.6 },
    back: { left: 16 },
    details: { marginHorizontal: 16, borderRadius: 20, backgroundColor: colors.white, overflow: "hidden" },
    field: { minHeight: 68, paddingHorizontal: 12, paddingVertical: 12, gap: 4, justifyContent: "center" },
    divider: { borderTopWidth: 1, borderTopColor: colors.border },
    label: { fontSize: 15, fontWeight: "500", color: colors.text },
    value: { fontSize: 17, color: colors.text },
    privateValue: { color: colors.primary },
    eventsHeader: { backgroundColor: colors.background, paddingBottom: 12 },
    compactHeader: { overflow: "hidden", marginHorizontal: 16 },
    compactRow: { height: 58, flexDirection: "row", alignItems: "center", gap: 12, paddingBottom: 8 },
    compactButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.secondary, alignItems: "center", justifyContent: "center" },
    compactIdentity: { flex: 1, alignItems: "center" },
    compactName: { fontSize: 19, color: colors.text, fontWeight: "600" },
    compactUniversity: { fontSize: 14, color: colors.textSecondary },
    tabs: { alignSelf: "center", flexDirection: "row", padding: 5, borderRadius: 28, backgroundColor: colors.white, gap: 4 },
    tab: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 23, minHeight: 40, justifyContent: "center" },
    activeTab: { backgroundColor: colors.secondary },
    tabText: { fontSize: 17, color: colors.text, fontWeight: "500" },
    activeTabText: { color: colors.white },
    card: { marginHorizontal: 16, marginBottom: 10 },
    feedback: { alignItems: "center", padding: 20 },
    empty: { textAlign: "center", padding: 24, color: colors.textSecondary },
    search: { marginHorizontal: 16, marginTop: 12, backgroundColor: colors.white, borderRadius: 12, padding: 12, fontSize: 16, color: colors.text },
    filters: { flexDirection: "row", justifyContent: "center", flexWrap: "wrap", gap: 6, paddingHorizontal: 16, paddingTop: 12 },
    filter: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 18, backgroundColor: colors.white },
    filterText: { color: colors.text, fontSize: 13 },
    error: { color: colors.danger, textAlign: "center" },
    retry: { color: colors.primary, fontSize: 16, padding: 12 },
    signOut: { alignSelf: "center", marginTop: 20, padding: 12 },
    signOutText: { fontSize: 16, color: colors.danger },
});
