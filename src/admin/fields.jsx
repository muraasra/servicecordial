import React, { useEffect, useId, useState } from 'react';
import { ArrowDown, ArrowUp, ImagePlus, Plus, Trash2, Upload, X, Loader2 } from 'lucide-react';
import Picture from '../components/Picture';
import { libraryImages, libraryVideos, resolveVideo } from '../lib/media';
import { AuthError, deleteUpload, listUploads, uploadImage } from './api';

export const ui = {
  input: 'w-full rounded-xl border border-white/10 bg-[#0B1220] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#FFC107] focus:outline-none focus:ring-2 focus:ring-[#FFC107]/30',
  label: 'block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5',
  card: 'rounded-2xl border border-white/10 bg-[#0F1A33] p-5',
  btn: 'inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors disabled:opacity-50',
  btnGhost: 'inline-flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white transition-colors disabled:opacity-30',
};

export function Text({ label, value, onChange, multiline, hint, placeholder, type = 'text' }) {
  const id = useId();
  const Tag = multiline ? 'textarea' : 'input';
  return (
    <div>
      <label htmlFor={id} className={ui.label}>{label}</label>
      <Tag
        id={id}
        type={multiline ? undefined : type}
        rows={multiline ? 3 : undefined}
        value={value ?? ''}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className={`${ui.input} ${multiline ? 'resize-y min-h-20' : ''}`}
      />
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </div>
  );
}

export function Toggle({ label, checked, onChange }) {
  return (
    <label className="inline-flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
      <input type="checkbox" checked={Boolean(checked)} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4 accent-[#FFC107]" />
      {label}
    </label>
  );
}

export function Select({ label, value, onChange, options }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className={ui.label}>{label}</label>
      <select id={id} value={value ?? ''} onChange={(e) => onChange(e.target.value)} className={ui.input}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}

/** Liste éditable : ajout, suppression, réordonnancement. */
export function List({ label, items = [], onChange, render, create, itemTitle, max }) {
  const move = (i, d) => {
    const next = [...items];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    onChange(next);
  };
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className={ui.label}>{label} ({items.length})</p>
        <button type="button" disabled={max && items.length >= max} onClick={() => onChange([...items, create()])}
          className={`${ui.btn} bg-[#FFC107]/15 text-[#FFC107] hover:bg-[#FFC107]/25`}>
          <Plus size={16} aria-hidden /> Ajouter
        </button>
      </div>
      {items.map((item, i) => (
        <div key={i} className="rounded-xl border border-white/10 bg-[#0B1220]/60 p-4">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-semibold text-white truncate">{itemTitle?.(item, i) || `Élément ${i + 1}`}</p>
            <div className="flex shrink-0">
              <button type="button" className={ui.btnGhost} disabled={i === 0} onClick={() => move(i, -1)} aria-label="Monter"><ArrowUp size={14} /></button>
              <button type="button" className={ui.btnGhost} disabled={i === items.length - 1} onClick={() => move(i, 1)} aria-label="Descendre"><ArrowDown size={14} /></button>
              <button type="button" className={`${ui.btnGhost} hover:!bg-red-500/20 hover:!text-red-300`}
                onClick={() => window.confirm('Supprimer cet élément ?') && onChange(items.filter((_, j) => j !== i))} aria-label="Supprimer">
                <Trash2 size={14} />
              </button>
            </div>
          </div>
          <div className="grid gap-3">{render(item, (patch) => onChange(items.map((it, j) => (j === i ? { ...it, ...patch } : it))), i)}</div>
        </div>
      ))}
    </div>
  );
}

function Thumb({ image }) {
  const video = resolveVideo(image);
  if (video) return <img src={video.poster} alt="" className="w-full h-full object-cover" />;
  return <Picture image={image} sizes="200px" className="block w-full h-full" imgClassName="w-full h-full object-cover" />;
}

/** Sélecteur d'image : bibliothèque du site + images envoyées + envoi d'un nouveau fichier. */
export function ImageField({ label, value, onChange, allowVideo = false, onAuthError }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <p className={ui.label}>{label}</p>
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => setOpen(true)}
          className="relative w-28 h-20 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-[#0B1220] hover:border-[#FFC107] transition-colors"
          aria-label={`Changer : ${label}`}>
          {value ? <Thumb image={value} /> : <ImagePlus className="m-auto text-slate-500" />}
        </button>
        <div className="min-w-0">
          <button type="button" onClick={() => setOpen(true)} className={`${ui.btn} bg-white/10 text-white hover:bg-white/15`}>
            <ImagePlus size={16} aria-hidden /> Choisir / envoyer
          </button>
          <p className="mt-1 text-xs text-slate-500 truncate">{value?.startsWith?.('upload:') ? 'Image envoyée' : value}</p>
        </div>
      </div>
      {open && <MediaDialog allowVideo={allowVideo} onAuthError={onAuthError} onClose={() => setOpen(false)} onPick={(v) => { onChange(v); setOpen(false); }} />}
    </div>
  );
}

function MediaDialog({ onClose, onPick, allowVideo, onAuthError }) {
  const [uploads, setUploads] = useState(null);
  const [busy, setBusy] = useState(0);
  const [error, setError] = useState('');

  const refresh = () => listUploads().then((d) => setUploads(d.items)).catch((e) => { setUploads([]); if (e instanceof AuthError) onAuthError?.(); });
  useEffect(() => {
    refresh();
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError('');
    setBusy(0.05);
    try {
      const ref = await uploadImage(file, (p) => setBusy(Math.max(0.05, p)));
      onPick(ref);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(0);
    }
  };

  const grid = 'grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 gap-3';
  const tile = 'group relative aspect-[4/3] overflow-hidden rounded-lg border border-white/10 hover:border-[#FFC107] focus-visible:border-[#FFC107] transition-colors';

  return (
    <div role="dialog" aria-modal="true" aria-label="Médiathèque" className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="w-full max-w-4xl max-h-[88vh] overflow-y-auto rounded-2xl border border-white/10 bg-[#0F1A33] p-6 space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-bold text-white">Médiathèque</h2>
          <button type="button" onClick={onClose} className={ui.btnGhost} aria-label="Fermer"><X size={20} /></button>
        </div>

        <label className={`${ui.btn} bg-[#FFC107] text-[#0F172A] hover:bg-[#FFD54F] cursor-pointer`}>
          {busy ? <Loader2 size={16} className="animate-spin" aria-hidden /> : <Upload size={16} aria-hidden />}
          {busy ? `Optimisation et envoi… ${Math.round(busy * 100)} %` : 'Envoyer une nouvelle image'}
          <input type="file" accept="image/*" className="sr-only" onChange={onFile} disabled={Boolean(busy)} />
        </label>
        <p className="text-xs text-slate-500 -mt-4">L’image est automatiquement redimensionnée et convertie en WebP (≈ 100 à 300 Ko) avant l’envoi.</p>
        {error && <p role="alert" className="text-sm text-red-300">{error}</p>}

        <section>
          <h3 className={ui.label}>Mes images envoyées</h3>
          {uploads === null ? <p className="text-sm text-slate-500">Chargement…</p> : uploads.length === 0 ? (
            <p className="text-sm text-slate-500">Aucune image envoyée pour l’instant.</p>
          ) : (
            <div className={grid}>
              {uploads.map((u) => {
                const ref = `upload:${u.id}${u.ratio ? `|${u.ratio}` : ''}`;
                return (
                  <div key={u.id} className="relative">
                    <button type="button" className={`${tile} w-full`} onClick={() => onPick(ref)} title={u.name}><Thumb image={ref} /></button>
                    <button type="button" aria-label="Supprimer définitivement"
                      onClick={async () => { if (window.confirm('Supprimer définitivement cette image ? Vérifiez qu’elle n’est plus utilisée sur le site.')) { await deleteUpload(u.id); refresh(); } }}
                      className="absolute top-1 right-1 grid place-items-center w-7 h-7 rounded-full bg-black/70 text-white hover:bg-red-500">
                      <Trash2 size={13} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {allowVideo && (
          <section>
            <h3 className={ui.label}>Vidéos du site</h3>
            <div className={grid}>
              {libraryVideos.map((id) => (
                <button key={id} type="button" className={tile} onClick={() => onPick(id)} title={id}><Thumb image={id} /></button>
              ))}
            </div>
          </section>
        )}

        <section>
          <h3 className={ui.label}>Images d’origine du site</h3>
          <div className={grid}>
            {libraryImages.map((id) => (
              <button key={id} type="button" className={tile} onClick={() => onPick(id)} title={id}><Thumb image={id} /></button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
