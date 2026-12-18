import React from 'react';

export default function ConversationList({ conversations = [], activeId, onSelect, loading = false }) {
  if (loading) return <div className="ng-chat-empty">Chargement des conversations…</div>;
  if (!conversations.length) return <div className="ng-chat-empty">Aucune conversation pour le moment.</div>;
  return <aside className="ng-conversation-list" aria-label="Conversations">
    {conversations.map((conversation) => {
      const last = conversation.messages?.at(-1);
      return <button key={conversation.id} type="button"
        className={`ng-conversation-item ${activeId === conversation.id ? 'is-active' : ''}`}
        onClick={() => onSelect?.(conversation.id)}>
        <span className="ng-conversation-avatar">{(conversation.subject || 'C').slice(0, 1).toUpperCase()}</span>
        <span className="ng-conversation-copy"><strong>{conversation.subject || 'Conversation'}</strong>
          <small>{last?.body || 'Aucun message'}</small></span>
        {conversation.unreadCount > 0 && <span className="ng-unread-count">{conversation.unreadCount}</span>}
      </button>;
    })}
  </aside>;
}
