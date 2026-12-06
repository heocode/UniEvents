import {
    Pressable,
    Text,
    ActivityIndicator,
    StyleSheet,
    type StyleProp,
    type ViewStyle,
} from "react-native";

import { colors } from "../theme/colors";

interface ButtonProps {
    title: string;
    onPress: () => void;
    disabled?: boolean;
    loading?: boolean;
    variant?: "primary" | "secondary";
    style?: StyleProp<ViewStyle>;
}

export default function Button({
    title,
    onPress,
    disabled = false,
    loading = false,
    variant = "primary",
    style,
}: ButtonProps) {
    return (
        <Pressable
            onPress={onPress}
            disabled={disabled || loading}
            accessibilityRole="button"
            accessibilityState={{
                disabled: disabled || loading,
                busy: loading,
            }}
            style={({ pressed }) => [
                styles.button,
                variant === "secondary" && styles.secondary,
                style,
                disabled && styles.disabled,
                pressed && styles.pressed,
            ]}
        >
            {loading ? (
                <ActivityIndicator
                    color={disabled ? colors.disabledText : colors.white}
                />
            ) : (
                <Text style={[styles.title, disabled && styles.disabledTitle]}>
                    {title}
                </Text>
            )}
        </Pressable>
    );
}

const styles = StyleSheet.create({
    button: {
        height: 54,
        borderRadius: 30,
        backgroundColor: colors.primary,
        justifyContent: "center",
        alignItems: "center",
        paddingHorizontal: 24,

        shadowColor: "#000000",
        shadowOffset: {
            width: 0,
            height: 5,
        },
        shadowOpacity: 0.2,
        shadowRadius: 10,
        elevation: 5,
    },

    title: {
        color: colors.white,
        fontSize: 17,
        fontWeight: "600",
    },

    secondary: {
        backgroundColor: colors.secondary,
    },

    disabled: {
        backgroundColor: colors.disabled,
    },

    disabledTitle: {
        color: colors.disabledText,
    },

    pressed: {
        opacity: 0.8,
    },
});
