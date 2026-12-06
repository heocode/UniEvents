import {
    View,
    Text,
    Pressable,
    StyleSheet,
    ActivityIndicator,
    type ImageSourcePropType,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import EventIcon from "../../assets/icons/event.svg";

import type { Event, EventStatus } from "../types";

import { formatEventDate } from "../utils/formatEventDate";

interface EventCardProps {
    event: Event;
    icon?: ImageSourcePropType;
    onJoin?: (event: Event) => void;
    onLeave?: (event: Event) => void;
    onManage?: (event: Event) => void;
    onOpen?: (event: Event) => void;
    loading?: boolean;
    variant?: "feed" | "profile";
}

const statusConfig = {
    UPCOMING: {
        background: "#BED5FA",
        foreground: "#174184",
        button: "#174184",
        mutedButton: "#809AC2",
        label: "Upcoming...",
    },

    ONGOING: {
        background: "#D4EFBA",
        foreground: "#527A35",
        button: "#76A447",
        mutedButton: "#9ABD76",
        label: "Ongoing!",
    },

    COMPLETED: {
        background: "#E0E0E0",
        foreground: "#666666",
        button: "#A5A5A5",
        mutedButton: "#A5A5A5",
        label: "Completed",
    },
} satisfies Record<
    EventStatus,
    {
        background: string;
        foreground: string;
        button: string;
        mutedButton: string;
        label: string;
    }
>;

export default function EventCard({
    event,
    loading = false,
    onJoin,
    onLeave,
    onManage,
    onOpen,
    variant = "feed",
}: EventCardProps) {
    const profileCard = variant === "profile";
    const config = statusConfig[event.EVENTSTATUS];

    const isCompleted = event.EVENTSTATUS === "COMPLETED";

    const isOrganizer = event.USERSTATUS === "ORGANIZER";

    const isJoined = event.USERSTATUS === "JOINED";

    const isAttended = event.USERSTATUS === "ATTENDED";

    const isFull = event.ISFULL === 1;

    function getAction() {
        if (isOrganizer) {
            return {
                label: "Manage",
                backgroundColor: config.button,
                onPress: onManage,
            };
        }

        if (isAttended) {
            return {
                label: "Attended",
                backgroundColor: "#76A447",
                onPress: undefined,
            };
        }

        if (isCompleted) {
            return {
                label: "Ended",
                backgroundColor: config.button,
                onPress: undefined,
            };
        }

        if (isJoined) {
            return {
                label: "Joined",
                backgroundColor: config.mutedButton,
                onPress: onLeave,
            };
        }

        if (isFull) {
            return {
                label: "Full",
                backgroundColor: config.mutedButton,
                onPress: undefined,
            };
        }

        return {
            label: "Join",
            backgroundColor: config.button,
            onPress: onJoin,
        };
    }

    const action = getAction();

    const participantText =
        event.MAXCAPACITY === null
            ? `${event.PARTICIPANTCOUNT} joined`
            : `${event.PARTICIPANTCOUNT}/${event.MAXCAPACITY} joined`;

    return (
        <Pressable
            style={[styles.card, profileCard && styles.profileCard, { backgroundColor: config.background }]}
            onPress={() => onOpen?.(event)}
            accessibilityRole="button"
            accessibilityLabel={`View details for ${event.TITLE}`}
        >
            {/* Card header */}

            <View style={styles.header}>
                <View style={[styles.iconContainer, profileCard && styles.profileIcon]}>
                    <EventIcon width={profileCard ? 72 : 56} height={profileCard ? 72 : 56} />
                </View>

                <View style={styles.heading}>
                    <View style={styles.titleRow}>
                        <Text style={[styles.title, profileCard && styles.profileTitle]} numberOfLines={profileCard ? 2 : undefined}>{event.TITLE}</Text>

                        <Text
                            style={[
                                styles.status,
                                { color: config.foreground },
                            ]}
                        >
                            {config.label}
                        </Text>
                    </View>

                    <Text style={[styles.category, profileCard && styles.profileCategory]}>{event.CATEGORYNAME}</Text>
                </View>
            </View>

            {/* Card footer */}

            <View style={styles.footer}>
                <View style={styles.details}>
                    <View style={styles.detailRow}>
                        <Ionicons
                            name="people-outline"
                            size={15}
                            color={config.foreground}
                        />

                        <Text
                            style={[
                                styles.detailText,
                                profileCard && styles.profileDetail,
                                { color: config.foreground },
                            ]}
                        >
                            {participantText}
                        </Text>
                    </View>

                    {event.ADDRESS && (
                        <View style={styles.detailRow}>
                            <Ionicons
                                name="location-outline"
                                size={15}
                                color={config.foreground}
                            />

                            <Text
                                style={[
                                    styles.detailText,
                                    profileCard && styles.profileDetail,
                                    { color: config.foreground },
                                ]}
                            >
                                {event.ADDRESS}
                            </Text>
                        </View>
                    )}

                    <View style={styles.detailRow}>
                        <Ionicons
                            name="time-outline"
                            size={15}
                            color={config.foreground}
                        />

                        <Text
                            style={[
                                styles.detailText,
                                profileCard && styles.profileDetail,
                                { color: config.foreground },
                            ]}
                        >
                            {formatEventDate(event)}
                        </Text>
                    </View>
                </View>

                <Pressable
                    disabled={loading || !action.onPress}
                    onPress={(pressEvent) => {
                        pressEvent.stopPropagation();
                        action.onPress?.(event);
                    }}
                    style={({ pressed }) => [
                        styles.button,
                        {
                            backgroundColor: action.backgroundColor,
                            opacity: pressed ? 0.75 : 1,
                        },
                    ]}
                >
                    {loading ? (
                        <ActivityIndicator size="small" color="#FFFFFF" />
                    ) : (
                        <Text style={styles.buttonText}>{action.label}</Text>
                    )}
                </Pressable>
            </View>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    profileCard: { padding: 12, borderRadius: 20 },
    profileIcon: { width: 64, height: 64, borderRadius: 32 },
    profileTitle: { fontSize: 19 },
    profileCategory: { fontSize: 14 },
    profileDetail: { fontSize: 13 },
    card: {
        borderRadius: 18,
        padding: 8,
        width: "100%",
        gap: 12,
    },

    header: {
        flexDirection: "row",
        alignItems: "flex-start",
        gap: 7,
    },

    iconContainer: {
        width: 54,
        height: 54,
        borderRadius: 27,
        backgroundColor: "#FFFFFF",
        justifyContent: "center",
        alignItems: "center",
    },

    eventIcon: {
        width: 34,
        height: 34,
    },

    heading: {
        flex: 1,
        gap: 3,
    },

    titleRow: {
        flexDirection: "row",
        alignItems: "flex-start",
        gap: 6,
    },

    title: {
        flex: 1,
        fontSize: 17,
        fontWeight: "600",
        color: "#1C1D12",
    },

    category: {
        fontSize: 12,
        fontWeight: "500",
        color: "#808080",
    },

    status: {
        fontSize: 11,
        fontWeight: "400",
    },

    footer: {
        flexDirection: "row",
        alignItems: "flex-end",
        gap: 8,
    },

    details: {
        flex: 1,
        gap: 3,
    },

    detailRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
    },

    detailText: {
        flex: 1,
        fontSize: 11,
        fontWeight: "500",
    },

    button: {
        minWidth: 80,
        paddingHorizontal: 14,
        paddingVertical: 5,
        borderRadius: 30,
        alignItems: "center",
        justifyContent: "center",
    },

    buttonText: {
        color: "#FFFFFF",
        fontSize: 15,
        fontWeight: "600",
    },
});
