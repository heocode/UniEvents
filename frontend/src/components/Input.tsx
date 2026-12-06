import { TextInput, StyleSheet, type TextInputProps } from "react-native";

import { colors } from "../theme/colors";

export default function Input({ style, ...props }: TextInputProps) {
    return (
        <TextInput
            placeholderTextColor={colors.placeholder}
            {...props}
            style={[styles.input, style]}
        />
    );
}

const styles = StyleSheet.create({
    input: {
        width: "100%",
        height: 52,
        fontSize: 20,
        fontWeight: "500",
        color: colors.text,

        borderBottomWidth: 1.5,
        borderBottomColor: colors.border,

        paddingHorizontal: 16,
        paddingTop: 12,
        paddingBottom: 4,
    },
});
