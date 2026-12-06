import { useEffect, useRef, useState } from 'react';
import { useChat } from '../hooks/useChat';

export default function ChatBox({ socket, roomId, estConnecte }) {
  const [saisie, setSaisie] = useState('');
  const { messages, envoyerMessage } = useChat(socket, roomId);
  const finMessagesRef = useRef(null);

  useEffect(() => {
    if (finMessagesRef.current) {
      finMessagesRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  function handleSubmit(event) {
    event.preventDefault();
    envoyerMessage(saisie);
    setSaisie('');
  }

  return (
    <div className="jw-chat-container">
      <div className="w3-center jw-chat-header">
        <h4 className="jw-video-title">CHAT</h4>
      </div>

      <div className="jw-chatbox">
        {messages.length === 0 ? (
          <p className="jw-chat-empty">Aucun message pour le moment</p>
        ) : (
          messages.map((msg) => (
            <div key={msg.id} className="jw-chatbox-text w3-card w3-round w3-padding-small w3-margin-bottom">
              <p className="jw-chat-content">{msg.contenu}</p>
            </div>
          ))
        )}
        <div ref={finMessagesRef} />
      </div>

      <form onSubmit={handleSubmit} className="jw-chat-form">
        <input
          className="w3-input jw-chat-input"
          type="text"
          value={saisie}
          onChange={(e) => setSaisie(e.target.value)}
          placeholder="Écrire un message..."
          disabled={!estConnecte}
        />
        <button type="submit" className="w3-button w3-round btn-blaze" disabled={!estConnecte}>
          Envoyer
        </button>
      </form>
    </div>
  );
}

