import { useEffect, useState } from "react";

import { View, Text, StyleSheet, ActivityIndicator } from "react-native";

import { StatusBar } from "expo-status-bar";

import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";

import { KeyboardProvider } from "react-native-keyboard-controller";

import WelcomeScreen from "./src/screens/WelcomeScreen";
import LoginScreen from "./src/screens/LoginScreen";

import Button from "./src/components/Button";

import { login, getUser } from "./src/api/users.api";

import { saveSession, getSession, clearSession } from "./src/storage/session";

import type { User } from "./src/types";
import { colors } from "./src/theme/colors";

export default function App() {
    const [started, setStarted] = useState(false);
    const [user, setUser] = useState<User | null>(null);

    const [initializing, setInitializing] = useState(true);
    const [startupError, setStartupError] = useState("");

    useEffect(() => {
        restoreSession();
    }, []);

    async function restoreSession() {
        setInitializing(true);
        setStartupError("");

        try {
            const userId = await getSession();

            if (userId !== null) {
                const existingUser = await getUser(userId);
                setUser(existingUser);
            }
        } catch (error) {
            console.error("Session restoration failed:", error);

            setStartupError(
                error instanceof Error
                    ? error.message
                    : "Unable to restore session",
            );
        } finally {
            setInitializing(false);
        }
    }

    async function handleLogin(
        fullname: string,
        email: string,
        studentId: string,
    ) {
        const result = await login(fullname, email, studentId);

        await saveSession(result.USERID);

        setUser(result);
    }

    async function handleLogout() {
        try {
            await clearSession();

            setUser(null);
            setStarted(false);
            setStartupError("");
        } catch (error) {
            console.error("Logout failed:", error);

            setStartupError("Unable to clear session");
        }
    }

    return (
        <SafeAreaProvider>
            <KeyboardProvider>
                <StatusBar style="dark" />

                {initializing ? (
                    <View style={styles.loading}>
                        <ActivityIndicator
                            size="large"
                            color={colors.primary}
                        />
                    </View>
                ) : startupError ? (
                    <SafeAreaView style={styles.container}>
                        <View style={styles.content}>
                            <Text style={styles.title}>
                                Something went wrong
                            </Text>

                            <Text style={styles.subtitle}>{startupError}</Text>

                            <Button
                                title="Try Again"
                                onPress={restoreSession}
                            />

                            <Button title="Sign Out" onPress={handleLogout} />
                        </View>
                    </SafeAreaView>
                ) : user ? (
                    <SafeAreaView style={styles.container}>
                        <View style={styles.content}>
                            <Text style={styles.title}>
                                Welcome, {user.FIRSTNAME}!
                            </Text>

                            <Text style={styles.subtitle}>{user.EMAIL}</Text>

                            <Button title="Sign Out" onPress={handleLogout} />
                        </View>
                    </SafeAreaView>
                ) : started ? (
                    <LoginScreen onLogin={handleLogin} />
                ) : (
                    <WelcomeScreen onContinue={() => setStarted(true)} />
                )}
            </KeyboardProvider>
        </SafeAreaProvider>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },

    loading: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: colors.welcomeBackground,
    },

    content: {
        padding: 24,
        gap: 20,
    },

    title: {
        fontSize: 28,
        fontWeight: "700",
        color: colors.text,
    },

    subtitle: {
        fontSize: 16,
        color: colors.textSecondary,
    },
});
