import { useRef } from "react";
import EventForm, { type EventFormHandle } from "../components/EventForm";
import EventSheetContainer from "./EventSheetContainer";

interface CreateEventSheetProps {
    userId: number;
    visible: boolean;
    onClose: () => void;
    onCreated: () => void;
}

export default function CreateEventSheet({
    userId, visible, onClose, onCreated,
}: CreateEventSheetProps) {
    const formRef = useRef<EventFormHandle>(null);
    return (
        <EventSheetContainer
            visible={visible}
            onBack={() => formRef.current?.back()}
            onSwipeClose={() => formRef.current?.dismiss() ?? false}
        >
            {visible && (
                <EventForm ref={formRef} userId={userId} onClose={onClose} onSaved={onCreated} />
            )}
        </EventSheetContainer>
    );
}
