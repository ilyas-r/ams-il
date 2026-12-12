import { useEffect, useRef, useState } from 'react';
import { useChat } from '../hooks/useChat';
import { useLangue } from '../i18n/useLangue';

function formaterHeure(timestamp, locale) {
  const date = new Date(timestamp);
  return date.toLocaleTimeString(locale, {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function ChatBox({ socket, roomId, estConnecte }) {
  const { t, locale } = useLangue();
  const [saisie, setSaisie] = useState('');
  const { messages, pseudoActuel, erreurChat, envoyerMessage } = useChat(socket, roomId);
  const chatboxRef = useRef(null);

  useEffect(() => {
    if (chatboxRef.current) {
      chatboxRef.current.scrollTo({
        top: chatboxRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [messages]);

  function handleSubmit(event) {
    event.preventDefault();
    if (envoyerMessage(saisie)) {
      setSaisie('');
    }
  }

  return (
    <div className="jw-chat-container">
      <div className="w3-center jw-chat-header">
        <h4 className="jw-video-title">{t('chat.titre')}</h4>
        {pseudoActuel && (
          <p className="jw-chat-identity">
            <b>{pseudoActuel}</b>
          </p>
        )}
      </div>

      <div className="jw-chatbox" ref={chatboxRef}>
        {messages.length === 0 ? (
          <p className="jw-chat-empty">{t('chat.vide')}</p>
        ) : (
          messages.map((msg) =>
            // message automatique
            msg.systeme ? (
              <p key={msg.id} className="jw-chat-system">
                {msg.contenu} • {formaterHeure(msg.envoyeLe, locale)}
              </p>
            ) : (
              <div key={msg.id} className="jw-chatbox-text w3-card w3-round w3-padding-small w3-margin-bottom">
                <div className="jw-chat-meta">
                  <b className="jw-chat-author">{msg.pseudo}</b>
                  <span className="jw-chat-time">{formaterHeure(msg.envoyeLe, locale)}</span>
                </div>
                <p className="jw-chat-content">{msg.contenu}</p>
              </div>
            )
          )
        )}
      </div>

      {erreurChat && <p className="jw-error-text">{erreurChat}</p>}

      <form onSubmit={handleSubmit} className="jw-chat-form">
        <input
          className="w3-input jw-chat-input"
          type="text"
          maxLength={500}
          value={saisie}
          onChange={(e) => setSaisie(e.target.value)}
          placeholder={t('chat.placeholder')}
          disabled={!estConnecte}
        />
        <button type="submit" className="w3-button w3-round btn-blaze" disabled={!estConnecte}>
          {t('chat.envoyer')}
        </button>
      </form>

      <div className="jw-chat-counter">{saisie.length} / 500</div>
    </div>
  );
}
