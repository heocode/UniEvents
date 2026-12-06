import { useState } from "react";

import { View, Text, StyleSheet, Keyboard, ScrollView } from "react-native";

import {
    KeyboardStickyView,
    useKeyboardHandler,
} from "react-native-keyboard-controller";

import Animated, {
    useSharedValue,
    useAnimatedStyle,
} from "react-native-reanimated";

import {
    SafeAreaView,
    useSafeAreaInsets,
} from "react-native-safe-area-context";

import Button from "../components/Button";
import Input from "../components/Input";
import { colors } from "../theme/colors";

interface LoginScreenProps {
    onLogin: (
        fullname: string,
        email: string,
        studentId: string,
    ) => Promise<void>;
}

export default function LoginScreen({ onLogin }: LoginScreenProps) {
    const [fullname, setFullname] = useState("");
    const [email, setEmail] = useState("");
    const [studentId, setStudentId] = useState("");

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const insets = useSafeAreaInsets();

    const keyboardHeight = useSharedValue(0);
    const initialHeight = useSharedValue(0);
    const keyboardProgress = useSharedValue(0);

    useKeyboardHandler(
        {
            onStart: (event) => {
                "worklet";

                if (event.height > 0 && initialHeight.value === 0) {
                    initialHeight.value = event.height;
                }
            },

            onMove: (event) => {
                "worklet";

                keyboardHeight.value = event.height;
                keyboardProgress.value = event.progress;
            },

            onEnd: (event) => {
                "worklet";

                keyboardHeight.value = event.height;
                keyboardProgress.value = event.progress;

                if (event.height === 0) {
                    initialHeight.value = 0;
                }
            },
        },
        [],
    );

    const keyboardSpace = useAnimatedStyle(() => {
        return {
            height: Math.max(
                0,
                (initialHeight.value - insets.bottom) * keyboardProgress.value,
            ),
        };
    });

    const extraScrollSpace = useAnimatedStyle(() => {
        return {
            height: Math.max(0, keyboardHeight.value - initialHeight.value),
        };
    });

    const isValid =
        fullname.trim().length > 0 &&
        email.trim().includes("@") &&
        studentId.trim().length > 0;

    async function handleLogin() {
        if (!isValid || loading) return;

        setLoading(true);
        setError("");

        try {
            await onLogin(
                fullname.trim(),
                email.trim().toLowerCase(),
                studentId.trim(),
            );

            Keyboard.dismiss();
        } catch (error) {
            setError(
                error instanceof Error ? error.message : "Unable to continue",
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.body}>
                <ScrollView
                    style={styles.scroll}
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled"
                    keyboardDismissMode="on-drag"
                    showsVerticalScrollIndicator={false}
                    automaticallyAdjustKeyboardInsets={false}
                    bounces={false}
                >
                    <View style={styles.content}>
                        <View style={styles.heading}>
                            <Text style={styles.title}>Let’s get started!</Text>

                            <Text style={styles.subtitle}>
                                Enter your details to continue{"\n"}
                                to Unicon.
                            </Text>
                        </View>

                        <View style={styles.form}>
                            <Input
                                placeholder="Your Name"
                                value={fullname}
                                onChangeText={setFullname}
                                textContentType="name"
                                autoCapitalize="words"
                                autoCorrect={true}
                                spellCheck={true}
                                autoFocus
                            />

                            <Input
                                placeholder="Email"
                                value={email}
                                onChangeText={setEmail}
                                keyboardType="email-address"
                                textContentType="emailAddress"
                                autoCapitalize="none"
                                autoCorrect={false}
                                spellCheck={false}
                            />

                            <Input
                                placeholder="Student ID"
                                value={studentId}
                                onChangeText={setStudentId}
                                keyboardType="number-pad"
                            />

                            {!!error && (
                                <Text style={styles.error}>{error}</Text>
                            )}
                        </View>
                    </View>

                    <Animated.View style={extraScrollSpace} />
                </ScrollView>

                <Animated.View style={keyboardSpace} />
            </View>

            <KeyboardStickyView
                offset={{
                    closed: 0,
                    opened: insets.bottom,
                }}
            >
                <View style={styles.footer}>
                    <Button
                        title="Continue"
                        onPress={handleLogin}
                        disabled={!isValid}
                        loading={loading}
                    />
                </View>
            </KeyboardStickyView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.welcomeBackground,
    },

    body: {
        flex: 1,
    },

    scroll: {
        flex: 1,
    },

    scrollContent: {
        flexGrow: 1,
        justifyContent: "center",
        paddingHorizontal: 26,
        paddingVertical: 24,
    },

    content: {
        width: "100%",
    },

    heading: {
        alignItems: "center",
        marginBottom: 40,
    },

    title: {
        fontSize: 27,
        fontWeight: "700",
        color: colors.text,
        marginBottom: 8,
    },

    subtitle: {
        fontSize: 17,
        fontWeight: "500",
        color: colors.text,
        textAlign: "center",
        lineHeight: 21,
    },

    form: {
        width: "100%",
        gap: 6,
    },

    footer: {
        paddingHorizontal: 18,
        paddingTop: 12,
        paddingBottom: 12,
        backgroundColor: colors.welcomeBackground,
    },

    error: {
        color: colors.danger,
        fontSize: 14,
        marginTop: 16,
        textAlign: "center",
    },
});
