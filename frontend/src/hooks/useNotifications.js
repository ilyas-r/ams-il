import { useEffect, useState } from "react";

const TEMPS_AFF = 3500;

export function useNotifications(socket) {
    const [notifications, setNotifications] = useState([]);

    useEffect(() => {
        function onNotification(notif) {
            setNotifications((precedentes) => [...precedentes, notif]);

            setTimeout(() => {
                setNotifications((precedentes) =>
                    precedentes.filter((n) => n.id !== notif.id)
                );
            }, TEMPS_AFF);
        }

        socket.on('salon:notification', onNotification);

        return () => {
            socket.off('salon:notification', onNotification);
        };
    }, [socket]);
    return {notifications};
}

