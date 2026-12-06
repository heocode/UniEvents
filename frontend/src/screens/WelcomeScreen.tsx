import { View, Text, Image, StyleSheet } from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import Button from "../components/Button";
import { colors } from "../theme/colors";

interface WelcomeScreenProps {
    onContinue: () => void;
}

export default function WelcomeScreen({ onContinue }: WelcomeScreenProps) {
    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.content}>
                <Image
                    source={require("../../assets/images/welcome.png")}
                    style={styles.logo}
                    resizeMode="contain"
                />

                <Text style={styles.title}>Unicon</Text>

                <Text style={styles.subtitle}>
                    Everything around your college life,{"\n"}
                    in one place.
                </Text>
            </View>

            <Button title="Get Started" onPress={onContinue} />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.welcomeBackground,
        paddingHorizontal: 18,
        paddingBottom: 8,
    },

    content: {
        flex: 1,
        alignItems: "center",
        paddingTop: "28%",
    },

    logo: {
        width: 200,
        height: 200,
        marginBottom: 48,
    },

    title: {
        fontSize: 32,
        fontWeight: "700",
        color: colors.text,
        marginBottom: 16,
    },

    subtitle: {
        fontSize: 17,
        fontWeight: "500",
        textAlign: "center",
        color: colors.text,
        lineHeight: 22,
    },
});
