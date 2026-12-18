import React, { useState } from 'react';

export default function MessageComposer({ onSend, disabled = false }) {
  const [body, setBody] = useState('');
  const [sending, setSending] = useState(false);
  async function submit(event) {
    event.preventDefault();
    const value = body.trim();
    if (!value || sending || disabled) return;
    setSending(true);
    try { await onSend?.(value); setBody(''); }
    finally { setSending(false); }
  }
  return <form className="ng-message-composer" onSubmit={submit}>
    <label className="sr-only" htmlFor="ng-message-body">Votre message</label>
    <textarea id="ng-message-body" value={body} maxLength={5000} rows={2}
      placeholder="Écrivez votre message…" onChange={(e) => setBody(e.target.value)} disabled={disabled || sending} />
    <div className="ng-composer-footer"><small>{body.length}/5000</small>
      <button type="submit" disabled={disabled || sending || !body.trim()}>{sending ? 'Envoi…' : 'Envoyer'}</button></div>
  </form>;
}
