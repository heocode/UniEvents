import { useEffect, useState } from "react";

import {
    View,
    Text,
    FlatList,
    ActivityIndicator,
    StyleSheet,
} from "react-native";

import { getFeed } from "../api/events.api";

import type { Event } from "../types";

import { colors } from "../theme/colors";

import EventPost from "../components/EventPost";
import Header from "../components/Header";

interface HomeScreenProps {
    userId: number;
}

export default function HomeScreen({ userId }: HomeScreenProps) {
    const [events, setEvents] = useState<Event[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        loadFeed();
    }, [userId]);

    async function loadFeed() {
        setLoading(true);
        setError("");

        try {
            const result = await getFeed(userId);

            console.log("Events received:", result.length);

            setEvents(result);
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Unable to load events",
            );
        } finally {
            setLoading(false);
        }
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
                keyExtractor={(event) => String(event.EVENTID)}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.feedContent}
                ListEmptyComponent={
                    <Text style={styles.empty}>No events found</Text>
                }
                renderItem={({ item }) => (
                    <EventPost
                        event={item}
                        onJoin={(event) => {
                            console.log("Join:", event.EVENTID);
                        }}
                        onLeave={(event) => {
                            console.log("Leave:", event.EVENTID);
                        }}
                        onManage={(event) => {
                            console.log("Manage:", event.EVENTID);
                        }}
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
    feed: {
        flex: 1,
        backgroundColor: colors.background,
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
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    feedContent: {
        paddingBottom: 120,
    },
});
