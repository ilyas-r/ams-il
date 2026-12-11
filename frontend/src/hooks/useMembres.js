import { useEffect, useState } from "react";

function recupererPseudoLocal() {
  try {
    const pseudo = localStorage.getItem('utilisateur');
    if(!pseudo) return null;
    const utilisateur = JSON.parse(pseudo);
    return utilisateur && utilisateur.pseudo ? utilisateur.pseudo : null;
  } catch {
    return null;
  }
}

function recupererSessionId() {
  let id = sessionStorage.getItem('jw_session_id');
  if (!id) {
    id = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    sessionStorage.setItem('jw_session_id', id);
  }
  return id;
}

export function useMembres(socket, roomId) {
  const [membres, setMembres] = useState([]);

  useEffect(() => {
    function rejoindreMembres() {

      //renvoi salon pseudo et session
      socket.emit('membres:join', {
        roomId,
        pseudo: recupererPseudoLocal(),
        token: localStorage.getItem('token'),
        sessionId: recupererSessionId(),
      });
    }

    function onListeMembres(liste) {
      setMembres(liste);
    }

    socket.on('connect', rejoindreMembres);
    socket.on('membres:list', onListeMembres);

    if(socket.connected) {
      rejoindreMembres();
    }

    return () => {
      socket.off('connect', rejoindreMembres);
      socket.off('membres:list', onListeMembres);
    };
  }, [socket, roomId]);
  return { membres };
}