import { useState } from "react";
import { Modal, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import ProfileScreen from "../screens/ProfileScreen";
import ManageEventSheet from "../sheet/ManageEventSheet";
import type { User } from "../types";
import { colors } from "../theme/colors";

interface UserProfileModalProps {
    user: User;
    profileUserId: number;
    onClose: () => void;
    onChanged: () => void;
}

export default function UserProfileModal({ user, profileUserId, onClose, onChanged }: UserProfileModalProps) {
    const [selectedEventId, setSelectedEventId] = useState<number | null>(null);
    const [refreshKey, setRefreshKey] = useState(0);
    return (
        <Modal visible animationType="slide" onRequestClose={onClose}>
            <SafeAreaView style={styles.container}>
                <ProfileScreen
                    user={user}
                    profileUserId={profileUserId}
                    refreshKey={refreshKey}
                    onBack={onClose}
                    onOpenEvent={(event) => setSelectedEventId(event.EVENTID)}
                    onChanged={onChanged}
                />
                {selectedEventId !== null && (
                    <ManageEventSheet
                        key={selectedEventId}
                        eventId={selectedEventId}
                        userId={user.USERID}
                        onClose={() => setSelectedEventId(null)}
                        onChanged={() => {
                            setRefreshKey((key) => key + 1);
                            onChanged();
                        }}
                    />
                )}
            </SafeAreaView>
        </Modal>
    );
}

const styles = StyleSheet.create({ container: { flex: 1, backgroundColor: colors.background } });
