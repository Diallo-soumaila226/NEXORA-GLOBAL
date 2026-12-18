import React, { useEffect, useState } from 'react';
import { listRewards, saveReward, deleteReward } from '../services/loyalty-service.js';
const blank = { title: '', description: '', points_cost: 100, stock: '', is_active: true, image_url: '' };

export default function LoyaltyAdminPanel() {
  const [items, setItems] = useState([]); const [form, setForm] = useState(blank); const [busy, setBusy] = useState(false); const [notice, setNotice] = useState('');
  const refresh = () => listRewards({ activeOnly: false }).then(setItems);
  useEffect(() => { refresh().catch(e => setNotice(e.message)); }, []);
  const change = e => setForm(v => ({ ...v, [e.target.name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
  const edit = item => setForm({ ...item, stock: item.stock ?? '' });
  const submit = async e => { e.preventDefault(); setBusy(true); setNotice(''); try { await saveReward(form); setForm(blank); await refresh(); setNotice('Récompense enregistrée.'); } catch (err) { setNotice(err.message || 'Enregistrement impossible.'); } finally { setBusy(false); } };
  const remove = async id => { if (!window.confirm('Supprimer cette récompense ?')) return; try { await deleteReward(id); await refresh(); setNotice('Récompense supprimée.'); } catch (e) { setNotice(e.message); } };
  return <section className="loyalty-admin"><span className="loyalty-eyebrow">ADMINISTRATION</span><h2>Gestion des récompenses</h2>{notice && <p className="loyalty-notice" role="status">{notice}</p>}
    <form className="loyalty-form" onSubmit={submit}><h3>{form.id ? 'Modifier la récompense' : 'Nouvelle récompense'}</h3>
      <label>Titre<input name="title" value={form.title} onChange={change} required maxLength={120} /></label>
      <label>Description<textarea name="description" value={form.description || ''} onChange={change} rows="3" /></label>
      <div className="loyalty-form-row"><label>Coût en points<input name="points_cost" type="number" min="1" step="1" value={form.points_cost} onChange={change} required /></label><label>Stock (vide = illimité)<input name="stock" type="number" min="0" step="1" value={form.stock} onChange={change} /></label></div>
      <label>URL de l’image<input name="image_url" type="url" value={form.image_url || ''} onChange={change} placeholder="https://…" /></label>
      <label className="loyalty-check"><input name="is_active" type="checkbox" checked={Boolean(form.is_active)} onChange={change} /> Récompense active</label>
      <div className="loyalty-actions"><button disabled={busy}>{busy ? 'Enregistrement…' : 'Enregistrer'}</button><button type="button" className="secondary" onClick={() => setForm(blank)}>Réinitialiser</button></div>
    </form>
    <div className="loyalty-admin-list">{items.map(item => <div key={item.id}><div><b>{item.title}</b><small>{item.points_cost} pts · {item.is_active ? 'Active' : 'Inactive'}</small></div><div className="loyalty-actions"><button type="button" className="secondary" onClick={() => edit(item)}>Modifier</button><button type="button" className="danger" onClick={() => remove(item.id)}>Supprimer</button></div></div>)}</div>
  </section>;
}
