import AsyncStorage from "@react-native-async-storage/async-storage";

const SESSION_KEY = "unicon_user_id";

export async function saveSession(userId: number) {
    await AsyncStorage.setItem(SESSION_KEY, String(userId));

    console.log("Session saved:", userId);
}

export async function getSession(): Promise<number | null> {
    const value = await AsyncStorage.getItem(SESSION_KEY);

    console.log("Session restored:", value);

    return value !== null ? Number(value) : null;
}

export async function clearSession() {
    await AsyncStorage.removeItem(SESSION_KEY);

    console.log("Session cleared");
}
