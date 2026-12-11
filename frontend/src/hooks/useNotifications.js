import { useEffect, useState } from "react";

const TEMPS_AFF = 3500;

export function useNotifications(socket) {
    const [notifications, setNotifications] = useState([]);

    useEffect(() => {
        function onNotificaiton(notif) {
            setNotifications((precedentes) => [...precedentes, notif]);

            setTimeout(() => {
                setNotifications((precedentes) =>
                    precedentes.filter((n) => n.id !== notif.id)
                );
            }, TEMPS_AFF);
        }
        
        socket.on('salon:notification', onNotificaiton);

        return () => {
            socket.off('salon:notification', onNotificaiton);
        };
    }, [socket]);
    return {notifications};
}

