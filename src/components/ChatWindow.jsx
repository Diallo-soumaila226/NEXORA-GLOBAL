import React, { useState } from 'react';
import MessageComposer from './MessageComposer';
import { reportMessage } from '../services/messaging-service';

export default function ChatWindow({ conversation, currentUserId, onSend, onRead }) {
  const [reporting, setReporting] = useState(null);
  const [reason, setReason] = useState('');
  React.useEffect(() => { if (conversation?.id) onRead?.(conversation.id); }, [conversation?.id]);
  if (!conversation) return <section className="ng-chat-window ng-chat-empty">Sélectionnez une conversation pour afficher les messages.</section>;
  async function submitReport(event) {
    event.preventDefault();
    await reportMessage(reporting, reason);
    setReporting(null); setReason('');
    window.alert('Signalement transmis à l’administration.');
  }
  return <section className="ng-chat-window">
    <header className="ng-chat-header"><div><h2>{conversation.subject || 'Conversation'}</h2><small>Échange privé</small></div></header>
    <div className="ng-message-history" aria-live="polite">
      {(conversation.messages ?? []).map((message) => <article key={message.id}
        className={`ng-message ${message.sender_id === currentUserId ? 'is-mine' : ''}`}>
        <p>{message.body}</p><footer><time>{new Date(message.created_at).toLocaleString()}</time>
          {message.sender_id !== currentUserId && <button type="button" className="ng-report-link" onClick={() => setReporting(message.id)}>Signaler</button>}</footer>
      </article>)}
    </div>
    {reporting && <form className="ng-report-form" onSubmit={submitReport}>
      <label>Motif du signalement<input value={reason} onChange={(e) => setReason(e.target.value)} required maxLength={500} /></label>
      <button type="submit">Envoyer le signalement</button><button type="button" className="ng-secondary" onClick={() => setReporting(null)}>Annuler</button>
    </form>}
    <MessageComposer onSend={(body) => onSend?.(conversation.id, body)} />
  </section>;
}
