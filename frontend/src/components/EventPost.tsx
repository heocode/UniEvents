import { View, Text, Pressable, StyleSheet } from "react-native";

import { Ionicons } from "@expo/vector-icons";
import StudentIcon from "../../assets/icons/student.svg";

import type { Event } from "../types";

import { colors } from "../theme/colors";

import { formatRelativeTime } from "../utils/formatRelativeTime";

import EventCard from "./EventCard";

interface EventPostProps {
    event: Event;
    loading?: boolean;

    onJoin?: (event: Event) => void;
    onLeave?: (event: Event) => void;
    onManage?: (event: Event) => void;
    onOpen?: (event: Event) => void;
    onMore?: (event: Event) => void;
    onOpenProfile?: (userId: number) => void;
}

export default function EventPost({
    event,
    loading,
    onJoin,
    onLeave,
    onManage,
    onOpen,
    onMore,
    onOpenProfile,
}: EventPostProps) {
    const organizerName = [event.ORGANIZERFIRSTNAME, event.ORGANIZERLASTNAME]
        .filter(Boolean)
        .join(" ");

    return (
        <View style={styles.post}>
            <Pressable style={styles.avatar} onPress={() => onOpenProfile?.(event.CREATEDBY)} accessibilityRole="button" accessibilityLabel={`View ${organizerName}'s profile`}>
                <StudentIcon width={64} height={64} />
            </Pressable>

            <View style={styles.content}>
                <View style={styles.header}>
                    <Pressable style={styles.organizer} onPress={() => onOpenProfile?.(event.CREATEDBY)} accessibilityRole="button" accessibilityLabel={`View ${organizerName}'s profile`}>
                        <Text style={styles.organizerName} numberOfLines={1}>
                            {organizerName}
                        </Text>
                    </Pressable>

                    <Text style={styles.timestamp}>
                        {formatRelativeTime(event.CREATEDAT)}
                    </Text>

                    <Pressable hitSlop={8} onPress={() => onMore?.(event)}>
                        <Ionicons
                            name="ellipsis-horizontal"
                            size={19}
                            color={colors.text}
                        />
                    </Pressable>
                </View>

                {event.DESCRIPTION ? (
                    <Text style={styles.description}>{event.DESCRIPTION}</Text>
                ) : null}

                <View style={styles.cardContainer}>
                    <EventCard
                        event={event}
                        loading={loading}
                        onJoin={onJoin}
                        onLeave={onLeave}
                        onManage={onManage}
                        onOpen={onOpen}
                    />
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    post: {
        flexDirection: "row",
        alignItems: "flex-start",

        paddingHorizontal: 16,
        paddingVertical: 12,

        gap: 8,

        borderBottomWidth: 1,
        borderBottomColor: colors.border,
    },

    avatar: {
        width: 46,
        height: 46,
        borderRadius: 23,

        backgroundColor: "#FFFFFF",

        alignItems: "center",
        justifyContent: "center",
    },

    content: {
        flex: 1,
        gap: 3,
    },

    header: {
        flexDirection: "row",
        alignItems: "center",
        gap: 5,
    },

    organizerName: {
        fontSize: 16,
        fontWeight: "600",
        color: colors.text,
    },
    organizer: { flex: 1 },

    timestamp: {
        fontSize: 11,
        color: colors.textSecondary,
    },

    description: {
        fontSize: 14,
        lineHeight: 18,
        color: colors.text,
    },

    cardContainer: {
        width: "100%",
        maxWidth: 340,
        marginTop: 3,
    },
});
