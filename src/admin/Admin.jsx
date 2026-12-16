import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, History, Download, Upload, LogOut, Save, Loader2, Lock, RotateCcw, ExternalLink, Check } from 'lucide-react';
import defaultContent from '../content/defaultContent';
import { mergeContent, useContentControls } from '../content/ContentContext';
import { AuthError, clearToken, fetchContent, getToken, getVersion, listHistory, login, saveContent } from './api';
import { ImageField, List, Select, Text, Toggle, ui } from './fields';

const SECTIONS = [
  { id: 'hero', label: 'Accueil' },
  { id: 'mission', label: 'Mission' },
  { id: 'offers', label: 'Offres' },
  { id: 'gallery', label: 'Galerie' },
  { id: 'social', label: 'Réseaux sociaux' },
  { id: 'contact', label: 'Contact & pied de page' },
  { id: 'seo', label: 'Référencement' },
];

const DRAFT_KEY = 'sc-admin-draft';
const slug = (s) => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || `id-${Date.now()}`;

/* ------------------------------------------------------------------ */
function LoginScreen({ onSuccess }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await login(password);
      onSuccess();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen grid place-items-center bg-[#0B1220] px-6" style={{ background: 'radial-gradient(58.98% 58.98% at 55.9% 41.02%, #1E293B 0%, #0B1220 60.45%, #0F172A 100%)' }}>
      <form onSubmit={submit} className={`${ui.card} w-full max-w-sm space-y-5 shadow-2xl`}>
        <div className="text-center space-y-2">
          <span className="mx-auto grid place-items-center w-14 h-14 rounded-2xl bg-[#FFC107]/15 text-[#FFC107]"><Lock aria-hidden /></span>
          <h1 className="font-display text-2xl font-bold text-white">Coulisses</h1>
          <p className="text-sm text-slate-400">Espace d’édition du site Service Cordial</p>
        </div>
        <Text label="Mot de passe" type="password" value={password} onChange={setPassword} />
        {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
        <button type="submit" disabled={busy || !password} className={`${ui.btn} w-full py-3 bg-[#FFC107] text-[#0F172A] hover:bg-[#FFD54F]`}>
          {busy && <Loader2 size={16} className="animate-spin" aria-hidden />} Se connecter
        </button>
        <Link to="/" className="block text-center text-xs text-slate-500 hover:text-slate-300">← Retour au site</Link>
      </form>
    </div>
  );
}

/* ------------------------------------------------------------------ */
function SectionEditor({ section, draft, set, onAuthError }) {
  const d = draft[section];
  const patch = (p) => set({ ...draft, [section]: { ...d, ...p } });
  const img = (props) => <ImageField onAuthError={onAuthError} {...props} />;

  switch (section) {
    case 'hero':
      return (
        <div className="grid gap-4">
          <Text label="Titre principal" value={d.title} onChange={(v) => patch({ title: v })} />
          <Text label="Sous-titre" multiline value={d.subtitle} onChange={(v) => patch({ subtitle: v })} />
          <Text label="Texte du bouton" value={d.ctaLabel} onChange={(v) => patch({ ctaLabel: v })} />
          <p className="text-xs text-slate-500">La vidéo et les images flottantes de l’accueil font partie de l’animation d’origine : elles se remplacent dans <code>media-src/</code> puis <code>npm run media</code>.</p>
        </div>
      );

    case 'mission':
      return (
        <div className="grid gap-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <Text label="Sur-titre" value={d.eyebrow} onChange={(v) => patch({ eyebrow: v })} />
            <Text label="Badge de la carte" value={d.badge} onChange={(v) => patch({ badge: v })} />
          </div>
          <Text label="Titre" value={d.title} onChange={(v) => patch({ title: v })} />
          <Text label="Introduction" multiline value={d.intro} onChange={(v) => patch({ intro: v })} />
          <Text label="Texte du bouton" value={d.ctaLabel} onChange={(v) => patch({ ctaLabel: v })} />
          <List
            label="Prestations"
            items={d.items}
            onChange={(items) => patch({ items })}
            itemTitle={(it) => `${it.emoji || ''} ${it.title || 'Nouvelle prestation'}`}
            create={() => ({ id: `m-${Date.now()}`, emoji: '✨', title: '', desc: '', media: 'image', image: 'galerie-1' })}
            render={(it, up) => (
              <>
                <div className="grid grid-cols-[80px_1fr] gap-3">
                  <Text label="Emoji" value={it.emoji} onChange={(v) => up({ emoji: v })} />
                  <Text label="Titre" value={it.title} onChange={(v) => up({ title: v })} />
                </div>
                <Text label="Description" multiline value={it.desc} onChange={(v) => up({ desc: v })} />
                {img({ label: 'Visuel (photo ou vidéo)', value: it.image, allowVideo: true, onChange: (v) => up({ image: v, media: /^(hero-video)$/.test(v) ? 'video' : 'image' }) })}
              </>
            )}
          />
          <List
            label="Chiffres clés"
            items={d.stats}
            max={4}
            onChange={(stats) => patch({ stats })}
            itemTitle={(s) => `${s.value} — ${s.label}`}
            create={() => ({ value: '', label: '' })}
            render={(s, up) => (
              <div className="grid grid-cols-2 gap-3">
                <Text label="Valeur" value={s.value} onChange={(v) => up({ value: v })} />
                <Text label="Libellé" value={s.label} onChange={(v) => up({ label: v })} />
              </div>
            )}
          />
        </div>
      );

    case 'offers':
      return (
        <div className="grid gap-4">
          <div className="grid sm:grid-cols-3 gap-4">
            <Text label="Titre de section" value={d.title} onChange={(v) => patch({ title: v })} />
            <Text label="Texte du bouton" value={d.ctaLabel} onChange={(v) => patch({ ctaLabel: v })} />
            <Text label="Défilement auto (s, 0 = off)" type="number" value={d.autoplaySeconds} onChange={(v) => patch({ autoplaySeconds: Number(v) })} />
          </div>
          <List
            label="Packs"
            items={d.packs}
            onChange={(packs) => patch({ packs })}
            itemTitle={(p) => p.name || 'Nouveau pack'}
            create={() => ({ id: `p-${Date.now()}`, name: '', title: '', description: '', image: 'pack-amour' })}
            render={(p, up) => (
              <>
                <div className="grid sm:grid-cols-2 gap-3">
                  <Text label="Nom du pack" value={p.name} onChange={(v) => up({ name: v, id: p.id || slug(v) })} />
                  <Text label="Accroche" value={p.title} onChange={(v) => up({ title: v })} />
                </div>
                <Text label="Description" multiline value={p.description} onChange={(v) => up({ description: v })} />
                {img({ label: 'Photo du pack', value: p.image, onChange: (v) => up({ image: v }) })}
              </>
            )}
          />
        </div>
      );

    case 'gallery':
      return (
        <div className="grid gap-4">
          <Text label="Titre" value={d.title} onChange={(v) => patch({ title: v })} />
          <Text label="Description" multiline value={d.description} onChange={(v) => patch({ description: v })} />
          <Text label="Texte du bouton" value={d.ctaLabel} onChange={(v) => patch({ ctaLabel: v })} />
          <List
            label="Images"
            items={d.images}
            onChange={(images) => patch({ images })}
            itemTitle={(g, i) => g.alt || `Image ${i + 1}`}
            create={() => ({ image: 'galerie-1', alt: '', size: 'small' })}
            render={(g, up) => (
              <>
                {img({ label: 'Image', value: g.image, onChange: (v) => up({ image: v }) })}
                <Text label="Description (texte alternatif, important pour Google et l’accessibilité)" value={g.alt} onChange={(v) => up({ alt: v })} />
                <div className="grid sm:grid-cols-3 gap-3">
                  <Select label="Taille" value={g.size} onChange={(v) => up({ size: v })}
                    options={[{ value: 'small', label: 'Petite' }, { value: 'medium', label: 'Moyenne (haute)' }, { value: 'large', label: 'Grande' }]} />
                  <Text label="Badge (facultatif)" value={g.badge} onChange={(v) => up({ badge: v })} placeholder="Nouveau" />
                  <Text label="Cadrage (facultatif)" value={g.pos} onChange={(v) => up({ pos: v })} placeholder="50% 50%" />
                </div>
              </>
            )}
          />
        </div>
      );

    case 'social': {
      const net = (key, name) => (
        <div className={`${ui.card} grid gap-3`}>
          <p className="font-semibold text-white">{name}</p>
          <Text label="Lien du profil" value={d[key].url} onChange={(v) => patch({ [key]: { ...d[key], url: v.trim() } })}
            placeholder={key === 'tiktok' ? 'https://www.tiktok.com/@votrecompte' : 'https://www.facebook.com/…'}
            hint={key === 'tiktok' && !d[key].url ? 'Tant que ce champ est vide, la carte TikTok affiche « Bientôt disponible ».' : undefined} />
          <Text label="Description" value={d[key].description} onChange={(v) => patch({ [key]: { ...d[key], description: v } })} />
          <Text label="Texte du bouton" value={d[key].cta} onChange={(v) => patch({ [key]: { ...d[key], cta: v } })} />
        </div>
      );
      return (
        <div className="grid gap-4">
          <Text label="Titre" value={d.title} onChange={(v) => patch({ title: v })} />
          <Text label="Sous-titre" multiline value={d.subtitle} onChange={(v) => patch({ subtitle: v })} />
          <div className="grid lg:grid-cols-2 gap-4">{net('facebook', 'Facebook')}{net('tiktok', 'TikTok')}</div>
          <List
            label="Vidéos TikTok à la une (6 max)"
            max={6}
            items={d.tiktokVideos.map((url) => ({ url }))}
            onChange={(list) => patch({ tiktokVideos: list.map((x) => x.url) })}
            itemTitle={(v, i) => `Vidéo ${i + 1}`}
            create={() => ({ url: '' })}
            render={(v, up) => (
              <Text label="Lien de la vidéo" value={v.url} onChange={(x) => up({ url: x.trim() })}
                placeholder="https://www.tiktok.com/@compte/video/1234567890123456789"
                hint={v.url && !/video\/\d+/.test(v.url) ? '⚠️ Lien non reconnu : copiez le lien complet de la vidéo (…/video/123…).' : 'Le lecteur TikTok ne se charge que si le visiteur clique.'} />
            )}
          />
        </div>
      );
    }

    case 'contact':
      return (
        <div className="grid gap-4">
          <Text label="Titre de la page contact" value={d.title} onChange={(v) => patch({ title: v })} />
          <Text label="Introduction" multiline value={d.intro} onChange={(v) => patch({ intro: v })} />
          <div className="grid sm:grid-cols-2 gap-4">
            <Text label="Disponibilités" value={d.availability} onChange={(v) => patch({ availability: v })} />
            <Text label="Email" type="email" value={d.email} onChange={(v) => patch({ email: v })} />
          </div>
          <List
            label="Téléphones"
            items={d.phones}
            onChange={(phones) => patch({ phones })}
            itemTitle={(p) => p.number || 'Nouveau numéro'}
            create={() => ({ label: '', number: '', whatsapp: true })}
            render={(p, up) => (
              <>
                <div className="grid sm:grid-cols-2 gap-3">
                  <Text label="Numéro (format international)" value={p.number} onChange={(v) => up({ number: v })} placeholder="+1 514 000 0000" />
                  <Text label="Libellé" value={p.label} onChange={(v) => up({ label: v })} placeholder="Canada" />
                </div>
                <Toggle label="Disponible sur WhatsApp" checked={p.whatsapp} onChange={(v) => up({ whatsapp: v })} />
              </>
            )}
          />
          <div className={`${ui.card} grid gap-3`}>
            <p className="font-semibold text-white">Pied de page</p>
            <Text label="Présentation" multiline value={draft.footer.tagline} onChange={(v) => set({ ...draft, footer: { ...draft.footer, tagline: v } })} />
            <Text label="Mention de copyright" value={draft.footer.copyright} onChange={(v) => set({ ...draft, footer: { ...draft.footer, copyright: v } })} />
          </div>
        </div>
      );

    case 'seo':
      return (
        <div className="grid gap-4">
          <Text label="Titre de l’onglet / de Google" value={d.title} onChange={(v) => patch({ title: v })}
            hint={`${(d.title || '').length} caractères — idéal : 50 à 60.`} />
          <Text label="Description Google" multiline value={d.description} onChange={(v) => patch({ description: v })}
            hint={`${(d.description || '').length} caractères — idéal : 140 à 160.`} />
        </div>
      );
    default:
      return null;
  }
}

/* ------------------------------------------------------------------ */
function Editor({ onLogout }) {
  const { setContent, setPreview } = useContentControls();
  const navigate = useNavigate();
  const [draft, setDraft] = useState(null);
  const [saved, setSaved] = useState(null);
  const [section, setSection] = useState('hero');
  const [status, setStatus] = useState({ type: 'idle' });
  const [history, setHistory] = useState(null);

  const handleAuth = useCallback((err) => {
    if (err instanceof AuthError) onLogout('Session expirée, reconnectez-vous.');
    else setStatus({ type: 'error', msg: err.message });
  }, [onLogout]);

  useEffect(() => {
    fetchContent()
      .then((remote) => {
        const merged = mergeContent(defaultContent, remote);
        setSaved(JSON.stringify(merged));
        // brouillon conservé (ex. retour d'aperçu) sinon contenu publié
        let local = null;
        try { local = JSON.parse(sessionStorage.getItem(DRAFT_KEY)); } catch { /* ignore */ }
        setDraft(local ? mergeContent(defaultContent, local) : merged);
      })
      .catch((e) => {
        setDraft(defaultContent);
        setSaved(JSON.stringify(defaultContent));
        setStatus({ type: 'error', msg: `Contenu publié illisible (${e.message}) : valeurs par défaut chargées.` });
      });
  }, []);

  const dirty = useMemo(() => draft && JSON.stringify(draft) !== saved, [draft, saved]);

  useEffect(() => {
    if (!draft) return;
    try {
      if (dirty) sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
      else sessionStorage.removeItem(DRAFT_KEY);
    } catch { /* ignore */ }
  }, [draft, dirty]);

  useEffect(() => {
    const warn = (e) => { if (dirty) { e.preventDefault(); e.returnValue = ''; } };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const publish = async () => {
    setStatus({ type: 'saving' });
    try {
      const { updatedAt } = await saveContent(draft);
      const published = { ...draft, updatedAt };
      setSaved(JSON.stringify(draft));
      setContent(published);
      setPreview(null);
      try { localStorage.setItem('sc-content-v2', JSON.stringify(published)); } catch { /* ignore */ }
      setStatus({ type: 'ok', msg: 'Publié ! Les visiteurs voient la nouvelle version.' });
    } catch (e) {
      handleAuth(e);
    }
  };

  const openPreview = () => {
    setPreview(draft);
    navigate('/');
  };

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(draft, null, 2)], { type: 'application/json' });
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: `service-cordial-contenu-${new Date().toISOString().slice(0, 10)}.json` });
    a.click();
    URL.revokeObjectURL(a.href);
  };
  const importJson = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      setDraft(mergeContent(defaultContent, JSON.parse(await file.text())));
      setStatus({ type: 'ok', msg: 'Sauvegarde importée : vérifiez puis publiez.' });
    } catch {
      setStatus({ type: 'error', msg: 'Fichier invalide.' });
    }
  };

  const loadHistory = () => listHistory().then((d) => setHistory(d.versions)).catch(handleAuth);
  const restore = async (key) => {
    try {
      const data = await getVersion(key);
      setDraft(mergeContent(defaultContent, data));
      setHistory(null);
      setStatus({ type: 'ok', msg: 'Version chargée dans l’éditeur : cliquez sur « Publier » pour la remettre en ligne.' });
    } catch (e) {
      handleAuth(e);
    }
  };

  if (!draft) return <div className="min-h-screen grid place-items-center bg-[#0B1220] text-slate-400"><Loader2 className="animate-spin" /></div>;

  return (
    <div className="min-h-screen bg-[#0B1220] text-slate-200">
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#0B1220]/90 backdrop-blur">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center gap-3">
          <img src="/media/logo-96.png" alt="" className="h-10 w-auto" />
          <p className="font-display text-lg font-bold text-white hidden sm:block">Coulisses</p>
          <span className={`ml-2 text-xs rounded-full px-2.5 py-1 ${dirty ? 'bg-[#FFC107]/15 text-[#FFC107]' : 'bg-emerald-500/15 text-emerald-300'}`}>
            {dirty ? 'Modifications non publiées' : 'À jour'}
          </span>
          <div className="ml-auto flex items-center gap-2">
            <button type="button" onClick={openPreview} className={`${ui.btn} bg-white/10 text-white hover:bg-white/15`}><Eye size={16} aria-hidden /><span className="hidden md:inline">Aperçu</span></button>
            <button type="button" onClick={publish} disabled={!dirty || status.type === 'saving'} className={`${ui.btn} bg-[#FFC107] text-[#0F172A] hover:bg-[#FFD54F]`}>
              {status.type === 'saving' ? <Loader2 size={16} className="animate-spin" aria-hidden /> : <Save size={16} aria-hidden />} Publier
            </button>
            <button type="button" onClick={() => onLogout()} className={ui.btnGhost} aria-label="Se déconnecter"><LogOut size={18} /></button>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-6 grid gap-6 md:grid-cols-[220px_1fr]">
        <aside className="space-y-4">
          <nav aria-label="Sections" className="flex md:flex-col gap-1 overflow-x-auto pb-1">
            {SECTIONS.map((s) => (
              <button key={s.id} type="button" onClick={() => setSection(s.id)} aria-current={section === s.id ? 'page' : undefined}
                className={`whitespace-nowrap text-left rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${section === s.id ? 'bg-[#FFC107] text-[#0F172A]' : 'hover:bg-white/5 text-slate-300'}`}>
                {s.label}
              </button>
            ))}
          </nav>
          <div className="hidden md:grid gap-1 pt-4 border-t border-white/10">
            <button type="button" onClick={loadHistory} className={ui.btnGhost + ' justify-start'}><History size={14} aria-hidden /> Historique des versions</button>
            <button type="button" onClick={exportJson} className={ui.btnGhost + ' justify-start'}><Download size={14} aria-hidden /> Exporter une sauvegarde</button>
            <label className={ui.btnGhost + ' justify-start cursor-pointer'}><Upload size={14} aria-hidden /> Importer une sauvegarde<input type="file" accept="application/json" className="sr-only" onChange={importJson} /></label>
            <button type="button" className={ui.btnGhost + ' justify-start'}
              onClick={() => window.confirm('Remettre cette section à son contenu d’origine ?') && setDraft({ ...draft, [section]: defaultContent[section], ...(section === 'contact' ? { footer: defaultContent.footer } : {}) })}>
              <RotateCcw size={14} aria-hidden /> Réinitialiser la section
            </button>
            <a href="/" target="_blank" rel="noopener noreferrer" className={ui.btnGhost + ' justify-start'}><ExternalLink size={14} aria-hidden /> Ouvrir le site</a>
          </div>
        </aside>

        <main className="space-y-4 min-w-0">
          {status.msg && (
            <p role={status.type === 'error' ? 'alert' : 'status'}
              className={`flex items-center gap-2 rounded-xl px-4 py-3 text-sm ${status.type === 'error' ? 'bg-red-500/15 text-red-200' : 'bg-emerald-500/15 text-emerald-200'}`}>
              {status.type === 'ok' && <Check size={16} aria-hidden />} {status.msg}
            </p>
          )}

          {history && (
            <div className={ui.card}>
              <div className="flex justify-between items-center mb-3">
                <h2 className="font-semibold text-white">Versions précédentes</h2>
                <button type="button" className={ui.btnGhost} onClick={() => setHistory(null)}>Fermer</button>
              </div>
              {history.length === 0 ? <p className="text-sm text-slate-500">Aucune version archivée pour l’instant.</p> : (
                <ul className="divide-y divide-white/5">
                  {history.map((h) => (
                    <li key={h.key} className="flex items-center justify-between py-2 text-sm">
                      {new Date(h.date).toLocaleString('fr-FR')}
                      <button type="button" className={ui.btnGhost} onClick={() => restore(h.key)}>Charger</button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <section className={ui.card}>
            <h1 className="font-display text-2xl font-bold text-white mb-5">{SECTIONS.find((s) => s.id === section)?.label}</h1>
            <SectionEditor section={section} draft={draft} set={setDraft} onAuthError={() => onLogout('Session expirée, reconnectez-vous.')} />
          </section>
        </main>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
export default function Admin() {
  const [authed, setAuthed] = useState(() => Boolean(getToken()));
  const [notice, setNotice] = useState('');
  const { setPreview } = useContentControls();

  // En revenant d'un aperçu, le site public retrouve le contenu publié
  useEffect(() => setPreview(null), [setPreview]);

  const logout = useCallback((msg = '') => {
    clearToken();
    setNotice(msg);
    setAuthed(false);
  }, []);

  if (!authed) {
    return (
      <div data-admin-root>
        {notice && <p className="fixed top-4 inset-x-0 mx-auto w-fit z-10 rounded-full bg-[#FFC107] px-4 py-2 text-sm font-medium text-[#0F172A]">{notice}</p>}
        <LoginScreen onSuccess={() => { setNotice(''); setAuthed(true); }} />
      </div>
    );
  }
  return <div data-admin-root><Editor onLogout={logout} /></div>;
}
