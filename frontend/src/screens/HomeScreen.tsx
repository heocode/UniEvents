import { useCallback, useEffect, useState, useRef } from "react";

import {
    View,
    Text,
    FlatList,
    ActivityIndicator,
    StyleSheet,
    Alert,
    Pressable,
} from "react-native";

import { getFeed, joinEvent, leaveEvent } from "../api/events.api";

import type { Event } from "../types";

import { colors } from "../theme/colors";

import Header from "../components/Header";
import EventPost from "../components/EventPost";

interface HomeScreenProps {
    userId: number;
    refreshKey?: number;
    onOpenEvent: (event: Event) => void;
    onOpenProfile: (userId: number) => void;
}

export default function HomeScreen({ userId, refreshKey = 0, onOpenEvent, onOpenProfile }: HomeScreenProps) {
    const [events, setEvents] = useState<Event[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [pendingEventId, setPendingEventId] = useState<number | null>(null);

    const requestInProgress = useRef(false);

    const loadFeed = useCallback(() => {
        return getFeed(userId)
            .then((result) => {
                setEvents(result);
                setError("");
            })
            .catch((error: unknown) => {
                setError(
                    error instanceof Error
                        ? error.message
                        : "Unable to load events",
                );
            })
            .finally(() => setLoading(false));
    }, [userId]);

    useEffect(() => {
        loadFeed();
    }, [loadFeed, refreshKey]);

    async function handleParticipation(event: Event, action: "join" | "leave") {
        if (requestInProgress.current) return;

        requestInProgress.current = true;
        setPendingEventId(event.EVENTID);

        let participationChanged = false;

        try {
            if (action === "join") {
                await joinEvent(event.EVENTID, userId);
            } else {
                await leaveEvent(event.EVENTID, userId);
            }

            participationChanged = true;

            const updatedEvents = await getFeed(userId);

            setEvents(updatedEvents);
        } catch (error) {
            Alert.alert(
                participationChanged
                    ? "Unable to refresh feed"
                    : "Something went wrong",
                participationChanged
                    ? "Your registration was updated. Please refresh the feed."
                    : error instanceof Error
                      ? error.message
                      : "Unable to update participation",
            );
        } finally {
            requestInProgress.current = false;
            setPendingEventId(null);
        }
    }

    async function handleJoin(event: Event) {
        await handleParticipation(event, "join");
    }

    async function handleLeave(event: Event) {
        await handleParticipation(event, "leave");
    }

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color={colors.primary} />
            </View>
        );
    }

    if (error) {
        return (
            <View style={styles.center}>
                <Text>{error}</Text>
                <Pressable
                    onPress={() => {
                        setLoading(true);
                        setError("");
                        loadFeed();
                    }}
                    accessibilityRole="button"
                >
                    <Text style={styles.retry}>Try again</Text>
                </Pressable>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <Header
                onFilterPress={() => {
                    console.log("Open filters");
                }}
                onSearchPress={() => {
                    console.log("Open search");
                }}
            />

            <FlatList
                style={styles.feed}
                data={events}
                extraData={pendingEventId}
                keyExtractor={(event) => String(event.EVENTID)}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.feedContent}
                ListEmptyComponent={
                    <Text style={styles.empty}>No events found</Text>
                }
                renderItem={({ item }) => (
                    <EventPost
                        event={item}
                        loading={pendingEventId === item.EVENTID}
                        onJoin={handleJoin}
                        onLeave={handleLeave}
                        onManage={onOpenEvent}
                        onOpen={onOpenEvent}
                        onOpenProfile={onOpenProfile}
                        onMore={(event) => {
                            console.log("More:", event.EVENTID);
                        }}
                    />
                )}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },

    feed: {
        flex: 1,
        backgroundColor: colors.background,
    },

    feedContent: {
        paddingBottom: 120,
    },

    center: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },

    empty: {
        textAlign: "center",
        color: colors.textSecondary,
        marginTop: 30,
    },
    retry: {
        color: colors.primary,
        fontSize: 16,
        fontWeight: "600",
        padding: 12,
    },
});
