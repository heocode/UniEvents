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

import EventCard from "../components/EventCard";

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
        <FlatList
            data={events}
            keyExtractor={(event) => String(event.EVENTID)}
            contentContainerStyle={styles.list}
            ListEmptyComponent={<Text>No events found</Text>}
            renderItem={({ item }) => (
                <EventCard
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
                />
            )}
        />
    );
}

const styles = StyleSheet.create({
    center: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },

    list: {
        padding: 16,
        gap: 12,
    },
});
