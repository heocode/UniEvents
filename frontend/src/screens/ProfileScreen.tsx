import { View, Text, StyleSheet } from "react-native";

import Button from "../components/Button";

import type { User } from "../types";

import { colors } from "../theme/colors";

interface ProfileScreenProps {
    user: User;
    onLogout: () => void;
}

export default function ProfileScreen({ user, onLogout }: ProfileScreenProps) {
    return (
        <View style={styles.container}>
            <Text style={styles.title}>
                {user.FIRSTNAME} {user.LASTNAME}
            </Text>

            <Text style={styles.subtitle}>{user.EMAIL}</Text>

            <Button title="Sign Out" onPress={onLogout} />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 24,
        gap: 16,
        backgroundColor: colors.background,
    },

    title: {
        fontSize: 24,
        fontWeight: "600",
        color: colors.text,
    },

    subtitle: {
        fontSize: 16,
        color: colors.textSecondary,
    },
});
