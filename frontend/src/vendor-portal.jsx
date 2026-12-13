import React, { useEffect, useState } from 'react';
import {
  ArrowLeft, ArrowRight, BadgeCheck, Bell, Check, ChevronDown, CircleHelp,
  CircleUserRound, ChartNoAxesColumnIncreasing, Clock3, ExternalLink, Eye,
  Globe2, LayoutDashboard, LockKeyhole, LogIn, Megaphone, MessageSquareText,
  Package, Plus, Search, Settings, ShieldCheck, Sparkles, Store, Upload, X,
} from 'lucide-react';
import { readSavedLanguage, writeSavedLanguage } from './utils/language.js';
import './vendor-portal.css';

const API_BASE = '/api/v1';

const menu = [
  { id: 'overview', en: 'Overview', fr: 'Vue d’ensemble', icon: LayoutDashboard },
  { id: 'store', en: 'My storefront', fr: 'Ma vitrine', icon: Store },
  { id: 'products', en: 'Products', fr: 'Produits', icon: Package },
  { id: 'media', en: 'Media library', fr: 'Médiathèque', icon: Upload },
  { id: 'onboarding', en: 'Vendor onboarding', fr: 'Inscription vendeur', icon: CircleUserRound },
  { id: 'analytics', en: 'Analytics', fr: 'Analytique', icon: ChartNoAxesColumnIncreasing },
  { id: 'inquiries', en: 'Inquiries', fr: 'Demandes', icon: MessageSquareText },
  { id: 'feedback', en: 'Reviews & feedback', fr: 'Avis et retours', icon: BadgeCheck },
  { id: 'verification', en: 'Verification', fr: 'Vérification', icon: ShieldCheck },
  { id: 'marketing', en: 'Marketing studio', fr: 'Studio marketing', icon: Megaphone, planned: true },
  { id: 'settings', en: 'Settings', fr: 'Paramètres', icon: Settings },
  { id: 'help', en: 'Help & support', fr: 'Aide et assistance', icon: CircleHelp },
];

function languageStorage() {
  return {
    getItem: (key) => window.localStorage.getItem(key),
    setItem: (key, value) => window.localStorage.setItem(key, value),
  };
}

export function VendorPortal({ onBack, initialMode }) {
  const [language, setLanguage] = useState(() => readSavedLanguage(languageStorage()));
  const [mode, setMode] = useState(initialMode ?? 'signin');
  const [workspace, setWorkspace] = useState(false);
  const [section, setSection] = useState('overview');
  const [statusMessage, setStatusMessage] = useState('');
  const [catalogueStatus, setCatalogueStatus] = useState('idle');
  const [catalogueAttempt, setCatalogueAttempt] = useState(0);
  const [sampleProducts, setSampleProducts] = useState([]);
  const [sampleCategories, setSampleCategories] = useState([]);
  const [drafts, setDrafts] = useState([]);
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingDraftId, setEditingDraftId] = useState(null);
  const [draftForm, setDraftForm] = useState({ name: '', category: '', availability: '', amount: '', description: '' });
  const [draftSearch, setDraftSearch] = useState('');
  const [draftAvailability, setDraftAvailability] = useState('');
  const [storeDraft, setStoreDraft] = useState({ name: '', description: '', category: '', locality: '', hours: '', contact: '' });
  const [storePreviewSaved, setStorePreviewSaved] = useState(false);

  const t = (english, french) => language === 'fr' ? french : english;
  const activeMenu = menu.find((item) => item.id === section) ?? menu[0];

  useEffect(() => {
    try {
      writeSavedLanguage(language, languageStorage());
      document.documentElement.lang = language;
      window.dispatchEvent(new CustomEvent('simbiz-language-change', { detail: language }));
    } catch {
      // The language remains available for this visit if browser storage is unavailable.
    }
  }, [language]);

  useEffect(() => {
    const syncAuthRoute = () => {
      if (!window.location.pathname.startsWith('/vendor')) return;
      setWorkspace(false);
      setMode(window.location.pathname.includes('create-account') ? 'create' : 'signin');
    };
    window.addEventListener('popstate', syncAuthRoute);
    return () => window.removeEventListener('popstate', syncAuthRoute);
  }, []);

  useEffect(() => {
    if (!workspace) return undefined;
    const controller = new AbortController();
    setCatalogueStatus('loading');
    Promise.all([
      fetch(`${API_BASE}/products?limit=50`, { signal: controller.signal }).then(async (response) => {
        const body = await response.json();
        if (!response.ok) throw new Error('Sample catalogue is unavailable.');
        return body.data ?? [];
      }),
      fetch(`${API_BASE}/categories`, { signal: controller.signal }).then(async (response) => {
        const body = await response.json();
        if (!response.ok) throw new Error('Sample categories are unavailable.');
        return body.data ?? [];
      }),
    ]).then(([products, categories]) => {
      setSampleProducts(products);
      setSampleCategories(categories.filter((name) => name !== 'All goods'));
      setCatalogueStatus('ready');
    }).catch((error) => {
      if (error.name !== 'AbortError') setCatalogueStatus('error');
    });
    return () => controller.abort();
  }, [workspace, catalogueAttempt]);

  const catalogCategories = sampleCategories;

  function setAuthMode(nextMode) {
    setMode(nextMode);
    const path = nextMode === 'create' ? '/vendor/create-account' : '/vendor/sign-in';
    if (window.location.pathname !== path) window.history.pushState({ vendorPortal: true }, '', path);
    setStatusMessage('');
  }

  function submitAuth(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    if (mode === 'create' && form.get('password') !== form.get('password-confirmation')) {
      setStatusMessage(t('The passwords do not match. Your entries remain only in this form.', 'Les mots de passe ne correspondent pas. Vos saisies restent uniquement dans ce formulaire.'));
      return;
    }
    event.currentTarget.reset();
    setStatusMessage(t(
      'Account services are not connected in this preview. Your entries were not sent or saved.',
      'Les services de compte ne sont pas connectés dans cet aperçu. Vos saisies n’ont pas été envoyées ni enregistrées.',
    ));
  }

  function submitProductDraft(event) {
    event.preventDefault();
    const isEditing = editingDraftId !== null;
    const product = {
      id: editingDraftId ?? `draft-${Date.now()}`,
      name: draftForm.name.trim(),
      category: draftForm.category.trim(),
      availability: draftForm.availability,
      amount: draftForm.amount.trim(),
      description: draftForm.description.trim(),
    };
    setDrafts((current) => isEditing
      ? current.map((draft) => draft.id === editingDraftId ? product : draft)
      : [product, ...current]);
    setDraftSearch('');
    setDraftAvailability('');
    closeProductDraft();
    setStatusMessage(isEditing
      ? t('Draft updated in this session only. It is not published.', 'Brouillon modifié dans cette session uniquement. Il n’est pas publié.')
      : t('Draft added to this session only. It is not published.', 'Brouillon ajouté à cette session uniquement. Il n’est pas publié.'));
  }

  function openNewProductDraft() {
    setDraftForm({ name: '', category: '', availability: '', amount: '', description: '' });
    setEditingDraftId(null);
    setShowProductForm(true);
    setStatusMessage('');
  }

  function closeProductDraft() {
    setShowProductForm(false);
    setEditingDraftId(null);
    setDraftForm({ name: '', category: '', availability: '', amount: '', description: '' });
  }

  function editProductDraft(draft) {
    setDraftForm({ name: draft.name, category: draft.category, availability: draft.availability, amount: draft.amount, description: draft.description });
    setEditingDraftId(draft.id);
    setShowProductForm(true);
    setStatusMessage(t('Editing a session-only draft. No changes are published.', 'Modification d’un brouillon temporaire. Aucune modification n’est publiée.'));
  }

  function removeProductDraft(id) {
    const removedDraft = drafts.find((draft) => draft.id === id);
    setDrafts((current) => current.filter((draft) => draft.id !== id));
    if (editingDraftId === id) closeProductDraft();
    if (removedDraft) setStatusMessage(t('Draft removed from this session.', 'Brouillon supprimé de cette session.'));
  }

  function saveStorePreview(event) {
    event.preventDefault();
    setStorePreviewSaved(true);
  }

  function resetStorePreview() {
    setStoreDraft({ name: '', description: '', category: '', locality: '', hours: '', contact: '' });
    setStorePreviewSaved(false);
    setStatusMessage(t('Store preview cleared for this session.', 'Aperçu de boutique réinitialisé pour cette session.'));
  }

  function renderAuth() {
    return <main className="vp-auth-layout">
      <section className="vp-auth-story">
        <button className="vp-back-link" type="button" onClick={onBack}><ArrowLeft size={17}/>{t('Back to discovery', 'Retour à la découverte')}</button>
        <div className="vp-brand"><span className="vp-brand-mark"><Store size={21}/></span><span>vitrigo<small>by simbiz</small></span></div>
        <div className="vp-auth-story-copy">
          <span className="vp-kicker">{t('A workspace for local sellers', 'Un espace pour les vendeurs locaux')}</span>
          <h1>{t('Bring your good things to the neighbourhood.', 'Faites découvrir vos beaux produits à votre quartier.')}</h1>
          <p>{t('A clear place to prepare your storefront, manage product drafts and understand what is ready for the next step.', 'Un espace clair pour préparer votre vitrine, gérer vos brouillons de produits et comprendre les prochaines étapes.')}</p>
          <ul>
            <li><Check size={16}/>{t('One account. Vendor access is an added capability.', 'Un seul compte. L’accès vendeur est une capacité ajoutée.')}</li>
            <li><Check size={16}/>{t('Showcase physical goods and connect directly with customers.', 'Présentez des biens physiques et échangez directement avec les clients.')}</li>
            <li><Check size={16}/>{t('No checkout, product payments or delivery management.', 'Aucun paiement client, commande ou service de livraison.')}</li>
          </ul>
        </div>
        <p className="vp-auth-footnote">{t('Preview only · Account and vendor services are not connected.', 'Aperçu uniquement · Les services de compte et vendeur ne sont pas connectés.')}</p>
      </section>
      <section className="vp-auth-panel">
        <div className="vp-auth-panel-top">
          <label className="vp-language-select"><Globe2 size={15}/><select aria-label={t('Choose language', 'Choisir la langue')} value={language} onChange={(event) => setLanguage(event.target.value)}><option value="en">English</option><option value="fr">Français</option></select><ChevronDown size={14}/></label>
          <button className="vp-text-button" type="button" onClick={() => setAuthMode(mode === 'signin' ? 'create' : 'signin')}>{mode === 'signin' ? t('Create account', 'Créer un compte') : t('Sign in', 'Se connecter')}</button>
        </div>
        <div className="vp-auth-card">
          <span className="vp-auth-icon">{mode === 'signin' ? <LogIn size={23}/> : <CircleUserRound size={24}/>}</span>
          <p className="vp-kicker">{t('VENDOR PORTAL PREVIEW', 'APERÇU DU PORTAIL VENDEUR')}</p>
          <h2>{mode === 'signin' ? t('Welcome back', 'Bon retour') : t('Create your account', 'Créez votre compte')}</h2>
          <p className="vp-auth-intro">{mode === 'signin'
            ? t('Sign in to manage your vendor workspace.', 'Connectez-vous pour gérer votre espace vendeur.')
            : t('Start with one account. Vendor access can be added without creating a separate identity.', 'Commencez avec un seul compte. L’accès vendeur pourra être ajouté sans créer une identité séparée.')}</p>
          <form className="vp-auth-form" onSubmit={submitAuth} autoComplete="off">
            {mode === 'create' && <label>{t('Your name', 'Votre nom')}<input autoComplete="off" name="display-name" required placeholder={t('Name shown on your account', 'Nom affiché sur votre compte')}/></label>}
            <label>{t('Account identifier', 'Identifiant du compte')}<input autoComplete="off" name="account-identifier" required placeholder={t('Sign-in method is not configured', 'Méthode de connexion non configurée')}/></label>
            <label>{t('Password', 'Mot de passe')}<input autoComplete="new-password" name="password" type="password" required placeholder="••••••••"/></label>
            {mode === 'create' && <label>{t('Confirm password', 'Confirmer le mot de passe')}<input autoComplete="new-password" name="password-confirmation" type="password" required placeholder="••••••••"/></label>}
            {mode === 'signin' && <button className="vp-forgot" type="button" onClick={() => setStatusMessage(t('Password recovery is not available in this preview.', 'La récupération du mot de passe n’est pas disponible dans cet aperçu.'))}>{t('Forgot password?', 'Mot de passe oublié ?')}</button>}
            <button className="vp-primary-button" type="submit">{mode === 'signin' ? t('Sign in', 'Se connecter') : t('Create account', 'Créer un compte')}<ArrowRight size={17}/></button>
          </form>
          {statusMessage && <p className="vp-inline-notice" role="status">{statusMessage}</p>}
          <div className="vp-auth-divider"><span>{t('OR', 'OU')}</span></div>
          <button className="vp-demo-button" type="button" onClick={() => { setWorkspace(true); setSection('overview'); setStatusMessage(''); }}><Eye size={17}/>{t('Preview the vendor workspace', 'Explorer l’espace vendeur')}</button>
          <p className="vp-demo-caption">{t('Uses public sample catalogue data only. Nothing is tied to an account or saved.', 'Utilise uniquement le catalogue public de démonstration. Aucune donnée de compte n’est utilisée ou enregistrée.')}</p>
          <p className="vp-auth-switch">{mode === 'signin' ? t('New to Vitrigo?', 'Nouveau sur Vitrigo ?') : t('Already have an account?', 'Vous avez déjà un compte ?')} <button type="button" onClick={() => setAuthMode(mode === 'signin' ? 'create' : 'signin')}>{mode === 'signin' ? t('Create account', 'Créer un compte') : t('Sign in', 'Se connecter')}</button></p>
        </div>
        <p className="vp-legal-note">{t('Your account details are never submitted from this prototype.', 'Vos informations de compte ne sont jamais envoyées depuis ce prototype.')}</p>
      </section>
    </main>;
  }

  function renderOverview() {
    return <>
      <div className="vp-page-heading"><div><p className="vp-kicker">{t('YOUR SELLER SPACE', 'VOTRE ESPACE VENDEUR')}</p><h1>{t('Overview', 'Vue d’ensemble')}</h1><p>{t('A transparent snapshot of what is and is not connected yet.', 'Un aperçu transparent de ce qui est connecté — ou non.')}</p></div><span className="vp-preview-pill"><span/> {t('DEMO WORKSPACE', 'ESPACE DÉMO')}</span></div>
      <div className="vp-notice vp-notice-purple"><Sparkles size={19}/><div><strong>{t('This is a preview workspace', 'Ceci est un espace de démonstration')}</strong><p>{t('There is no signed-in vendor. Sample listings are public demo data; metrics and private store records are not available here.', 'Aucun vendeur n’est connecté. Les annonces sont des données de démonstration publiques ; les statistiques et données privées de boutique ne sont pas disponibles.')}</p></div></div>
      <div className="vp-stat-grid">
        <StatCard icon={<Eye/>} label={t('Product views', 'Vues produit')} value="—" detail={t('Vendor-scoped analytics unavailable', 'Statistiques vendeur indisponibles')} tone="blue" />
        <StatCard icon={<ExternalLink/>} label={t('Contact clicks', 'Clics de contact')} value="—" detail={t('No vendor contact route connected', 'Aucun canal de contact vendeur connecté')} tone="purple" />
        <StatCard icon={<MessageSquareText/>} label={t('Inquiries', 'Demandes')} value="—" detail={t('Vendor inbox unavailable', 'Boîte vendeur indisponible')} tone="green" />
        <StatCard icon={<BadgeCheck/>} label={t('Sales reported', 'Ventes signalées')} value="—" detail={t('No vendor outcome data connected', 'Aucune donnée de vente vendeur connectée')} tone="amber" />
      </div>
      <div className="vp-dashboard-grid">
        <section className="vp-card vp-analytics-card"><div className="vp-card-heading"><div><h2>{t('Store performance', 'Performance de la boutique')}</h2><p>{t('Private vendor analytics will appear when account services are connected.', 'Les statistiques privées apparaîtront lorsque les services de compte seront connectés.')}</p></div><span className="vp-status-chip"><Clock3 size={14}/>{t('Not connected', 'Non connecté')}</span></div><div className="vp-chart-empty"><ChartNoAxesColumnIncreasing size={35}/><strong>{t('No vendor analytics available', 'Aucune statistique vendeur disponible')}</strong><span>{t('We do not invent views, followers, ratings or sales.', 'Aucun chiffre de vues, d’abonnés, d’avis ou de ventes n’est inventé.')}</span></div></section>
        <section className="vp-card vp-quick-card"><div className="vp-card-heading"><div><h2>{t('Quick actions', 'Actions rapides')}</h2><p>{t('Explore preview-only workflows', 'Explorer les parcours de démonstration')}</p></div></div><button className="vp-action-row" onClick={() => { setSection('products'); openNewProductDraft(); }}><span className="vp-action-icon"><Plus size={18}/></span><span><b>{t('Prepare a product draft', 'Préparer un brouillon produit')}</b><small>{t('Session-only · not published', 'Session uniquement · non publié')}</small></span><ArrowRight size={16}/></button><button className="vp-action-row" onClick={() => setSection('store')}><span className="vp-action-icon"><Store size={18}/></span><span><b>{t('Preview your storefront', 'Prévisualiser votre vitrine')}</b><small>{t('No public changes are made', 'Aucune modification publique')}</small></span><ArrowRight size={16}/></button><button className="vp-action-row" onClick={() => setSection('onboarding')}><span className="vp-action-icon"><CircleUserRound size={18}/></span><span><b>{t('Review vendor onboarding', 'Consulter l’inscription vendeur')}</b><small>{t('Application service not connected', 'Service d’inscription non connecté')}</small></span><ArrowRight size={16}/></button><button className="vp-action-row" onClick={() => setSection('verification')}><span className="vp-action-icon"><ShieldCheck size={18}/></span><span><b>{t('Review verification status', 'Consulter le statut de vérification')}</b><small>{t('No documents are collected here', 'Aucun document n’est recueilli ici')}</small></span><ArrowRight size={16}/></button><button className="vp-action-row" onClick={() => setSection('inquiries')}><span className="vp-action-icon"><MessageSquareText size={18}/></span><span><b>{t('View customer inquiries', 'Consulter les demandes clients')}</b><small>{t('Inbox is not connected', 'Boîte de réception non connectée')}</small></span><ArrowRight size={16}/></button></section>
      </div>
      <section className="vp-card vp-activity-card"><div className="vp-card-heading"><div><h2>{t('Recent activity', 'Activité récente')}</h2><p>{t('Vendor account events are not connected.', 'Les événements du compte vendeur ne sont pas connectés.')}</p></div></div><div className="vp-activity-empty"><Clock3 size={19}/><span>{t('No activity is available in this preview.', 'Aucune activité n’est disponible dans cet aperçu.')}</span></div></section>
      <section className="vp-card vp-activity-card"><div className="vp-card-heading"><div><h2>{t('Listing review status', 'Statut de révision des annonces')}</h2><p>{t('Moderation services are not connected.', 'Les services de modération ne sont pas connectés.')}</p></div><ShieldCheck size={18}/></div><div className="vp-activity-empty"><ShieldCheck size={19}/><span>{t('No vendor-owned listing or review decision is available.', 'Aucune annonce attribuée à un vendeur ni décision de modération n’est disponible.')}</span></div></section>
      <section className="vp-card vp-boundary-card"><div className="vp-boundary-mark"><ShieldCheck size={20}/></div><div><h2>{t('Built around direct vendor connection', 'Conçu pour la mise en relation directe')}</h2><p>{t('Simbiz helps customers discover physical goods and contact vendors. It does not provide buyer checkout, product payments, order fulfillment or delivery management.', 'Simbiz aide les clients à découvrir des biens physiques et à contacter les vendeurs. La plateforme ne gère ni paiement client, ni commande, ni exécution ou livraison.')}</p></div></section>
    </>;
  }

  function renderProducts() {
    const normalizedDraftQuery = draftSearch.trim().toLocaleLowerCase(language === 'fr' ? 'fr-CM' : 'en-CM');
    const visibleDrafts = drafts.filter((draft) => {
      const matchesText = !normalizedDraftQuery || `${draft.name} ${draft.category} ${draft.description}`.toLocaleLowerCase(language === 'fr' ? 'fr-CM' : 'en-CM').includes(normalizedDraftQuery);
      const matchesAvailability = !draftAvailability || draft.availability === draftAvailability;
      return matchesText && matchesAvailability;
    });
    return <>
      <div className="vp-page-heading"><div><p className="vp-kicker">{t('CATALOGUE WORKSPACE', 'ESPACE CATALOGUE')}</p><h1>{t('Products', 'Produits')}</h1><p>{t('Public samples are read-only. Product drafts stay in this browser session.', 'Les exemples publics sont en lecture seule. Les brouillons restent dans cette session.')}</p></div><button className="vp-primary-button vp-heading-action" type="button" onClick={() => showProductForm ? closeProductDraft() : openNewProductDraft()}>{showProductForm ? <X size={17}/> : <Plus size={17}/>}{showProductForm ? t('Close draft form', 'Fermer le formulaire') : t('New draft', 'Nouveau brouillon')}</button></div>
      <div className="vp-notice vp-notice-amber"><Upload size={18}/><span>{t('Publishing, image upload, moderation status and vendor-owned product APIs are not connected. No draft is submitted. Do not upload private documents or media.', 'La publication, l’envoi d’images, le statut de modération et les API de produits vendeur ne sont pas connectés. Aucun brouillon n’est envoyé. N’envoyez aucun document ou média privé.')}</span></div>
      {showProductForm && <section className="vp-card vp-form-card"><div className="vp-card-heading"><div><h2>{editingDraftId ? t('Edit session draft', 'Modifier le brouillon de session') : t('Prepare a local draft', 'Préparer un brouillon local')}</h2><p>{t('This will not be sent to the API or published.', 'Ces informations ne seront ni envoyées à l’API ni publiées.')}</p></div><button className="vp-icon-button" type="button" onClick={closeProductDraft} aria-label={t('Close form', 'Fermer le formulaire')}><X size={18}/></button></div><form className="vp-product-form" onSubmit={submitProductDraft}><div className="vp-upload-placeholder vp-form-wide"><Upload size={21}/><b>{t('Product media', 'Médias produit')}</b><span>{t('Media upload is not connected. No file is selected or sent.', 'L’envoi de médias n’est pas connecté. Aucun fichier n’est sélectionné ni envoyé.')}</span></div><label>{t('Product name', 'Nom du produit')}<input name="name" required value={draftForm.name} onChange={(event) => setDraftForm((current) => ({ ...current, name: event.target.value }))} placeholder={t('Example: Handwoven basket', 'Ex. : panier tressé')}/></label><label>{t('Category (preview only)', 'Catégorie (aperçu uniquement)')}<input name="category" list="vp-sample-category-options" required value={draftForm.category} onChange={(event) => setDraftForm((current) => ({ ...current, category: event.target.value }))} placeholder={t('Choose or type a category', 'Choisir ou saisir une catégorie')}/><datalist id="vp-sample-category-options">{catalogCategories.map((category) => <option key={category} value={category}/>)}</datalist></label><label>{t('Availability (preview only)', 'Disponibilité (aperçu uniquement)')}<select name="availability" required value={draftForm.availability} onChange={(event) => setDraftForm((current) => ({ ...current, availability: event.target.value }))}><option value="" disabled>{t('Choose a status', 'Choisir un statut')}</option><option value="in_stock">{t('In stock', 'En stock')}</option><option value="out_of_stock">{t('Out of stock', 'En rupture')}</option><option value="pre_order">{t('Pre-order', 'Précommande')}</option><option value="discontinued">{t('Discontinued', 'Retiré')}</option></select></label><label>{t('Amount (currency policy pending)', 'Montant (devise en attente de décision)')}<input name="amount" type="text" required value={draftForm.amount} onChange={(event) => setDraftForm((current) => ({ ...current, amount: event.target.value }))} placeholder={t('Enter an amount', 'Saisir un montant')}/></label><label className="vp-form-wide">{t('Description', 'Description')}<textarea name="description" rows="3" value={draftForm.description} onChange={(event) => setDraftForm((current) => ({ ...current, description: event.target.value }))} placeholder={t('Describe the physical good', 'Décrivez le bien physique')}/></label><div className="vp-form-footer"><span>{t('Currency, validation and publication rules await approval.', 'La devise, la validation et les règles de publication sont en attente d’approbation.')}</span><button className="vp-primary-button" type="submit">{editingDraftId ? t('Update session draft', 'Mettre à jour le brouillon') : t('Save session draft', 'Enregistrer le brouillon de session')}<ArrowRight size={16}/></button></div></form></section>}
      {drafts.length > 0 && <section className="vp-card">
        <div className="vp-card-heading"><div><h2>{t('Drafts in this session', 'Brouillons de cette session')}</h2><p>{t('These disappear when you leave the workspace.', 'Ils disparaîtront lorsque vous quitterez cet espace.')}</p></div><span className="vp-status-chip">{visibleDrafts.length} / {drafts.length} {t('drafts', 'brouillons')}</span></div>
        <div className="vp-draft-filters">
          <label className="vp-draft-search"><span className="visually-hidden">{t('Search session drafts', 'Rechercher dans les brouillons')}</span><Search size={16}/><input type="search" value={draftSearch} onChange={(event) => setDraftSearch(event.target.value)} placeholder={t('Search drafts', 'Rechercher des brouillons')}/></label>
          <label className="vp-draft-status"><span>{t('Availability', 'Disponibilité')}</span><select value={draftAvailability} onChange={(event) => setDraftAvailability(event.target.value)}><option value="">{t('All drafts', 'Tous les brouillons')}</option><option value="in_stock">{t('In stock', 'En stock')}</option><option value="out_of_stock">{t('Out of stock', 'En rupture')}</option><option value="pre_order">{t('Pre-order', 'Précommande')}</option><option value="discontinued">{t('Discontinued', 'Retiré')}</option></select></label>
        </div>
        {visibleDrafts.length > 0 ? <div className="vp-draft-list">{visibleDrafts.map((draft) => <article className="vp-draft-row" key={draft.id}><span className="vp-draft-icon"><Package size={18}/></span><div><strong>{draft.name}</strong><small>{draft.category} · {draft.amount || '—'} · {{ in_stock: t('In stock', 'En stock'), out_of_stock: t('Out of stock', 'En rupture'), pre_order: t('Pre-order', 'Précommande'), discontinued: t('Discontinued', 'Retiré') }[draft.availability]} · {t('local draft', 'brouillon local')}</small></div><button type="button" className="vp-edit-draft" aria-label={`${t('Edit draft', 'Modifier le brouillon')}: ${draft.name}`} onClick={() => editProductDraft(draft)}>{t('Edit', 'Modifier')}</button><button type="button" className="vp-remove-draft" aria-label={`${t('Remove draft', 'Retirer le brouillon')}: ${draft.name}`} onClick={() => removeProductDraft(draft.id)}>{t('Remove', 'Retirer')}</button></article>)}</div> : <div className="vp-drafts-no-match"><PortalEmpty title={t('No drafts match these filters.', 'Aucun brouillon ne correspond à ces filtres.')} body={t('Clear the search or availability filter to see all session drafts.', 'Effacez la recherche ou le filtre de disponibilité pour revoir tous les brouillons.')}/><button type="button" className="vp-secondary-button" onClick={() => { setDraftSearch(''); setDraftAvailability(''); }}>{t('Clear draft filters', 'Effacer les filtres')}</button></div>}
      </section>}
      <section className="vp-card"><div className="vp-card-heading"><div><h2>{t('Public sample catalogue', 'Catalogue public de démonstration')}</h2><p>{t('Synthetic records from the shared preview database. These are not owned by this session.', 'Données synthétiques de la base démo. Elles ne sont pas attribuées à cette session.')}</p></div><span className="vp-sample-badge">{t('READ ONLY', 'LECTURE SEULE')}</span></div>{catalogueStatus === 'loading' ? <PortalEmpty title={t('Loading sample listings…', 'Chargement des annonces démo…')}/> : catalogueStatus === 'error' ? <><PortalEmpty role="alert" title={t('Catalogue unavailable', 'Catalogue indisponible')} body={t('Try again after the public catalogue service is reachable.', 'Réessayez lorsque le service de catalogue public sera disponible.')}/><button type="button" className="vp-secondary-button" onClick={() => setCatalogueAttempt((attempt) => attempt + 1)}>{t('Retry sample catalogue', 'Réessayer le catalogue démo')}<ArrowRight size={14}/></button></> : sampleProducts.length ? <div className="vp-table-wrap"><table className="vp-table" aria-label={t('Read-only public sample listings', 'Annonces publiques démo en lecture seule')}><thead><tr><th scope="col">{t('Product', 'Produit')}</th><th scope="col">{t('Category', 'Catégorie')}</th><th scope="col">{t('Amount', 'Montant')}</th><th scope="col">{t('Availability', 'Disponibilité')}</th><th scope="col">{t('Data source', 'Source')}</th></tr></thead><tbody>{sampleProducts.map((product) => <tr key={product.id}><td><span className="vp-product-name"><span className="vp-product-thumb">{product.image ? <img src={product.image} alt="" loading="lazy"/> : <Package size={18}/>}</span><span><b>{product.name}</b><small>{product.store}</small></span></span></td><td>{product.category}</td><td>{new Intl.NumberFormat(language === 'fr' ? 'fr-CM' : 'en-CM').format(product.price)} {product.currency}</td><td><span className="vp-status-chip">{{ in_stock: t('In stock', 'En stock'), out_of_stock: t('Out of stock', 'En rupture'), pre_order: t('Pre-order', 'Précommande'), discontinued: t('Discontinued', 'Retiré') }[product.availability] ?? t('Not provided', 'Non précisé')}</span></td><td><span className="vp-sample-badge">{t('SAMPLE', 'EXEMPLE')}</span></td></tr>)}</tbody></table></div> : <PortalEmpty title={t('No public sample listings found.', 'Aucune annonce démo publique trouvée.')}/>}</section>
    </>;
  }

  function renderMedia() {
    return <><div className="vp-page-heading"><div><p className="vp-kicker">{t('STORE ASSETS', 'RESSOURCES DE LA BOUTIQUE')}</p><h1>{t('Media library', 'Médiathèque')}</h1><p>{t('Manage only media attached to your own vendor account; no such account is connected in this preview.', 'Gérez uniquement les médias liés à votre compte vendeur ; aucun compte de ce type n’est connecté dans cet aperçu.')}</p></div></div><div className="vp-notice vp-notice-amber"><LockKeyhole size={19}/><span>{t('Uploads, media ownership, processing, moderation and deletion are not implemented. No file is selected or sent here.', 'L’envoi, la propriété, le traitement, la modération et la suppression des médias ne sont pas implémentés. Aucun fichier n’est sélectionné ni envoyé ici.')}</span></div><section className="vp-empty-panel"><span className="vp-large-icon"><Upload size={26}/></span><h2>{t('No vendor media is available', 'Aucun média vendeur n’est disponible')}</h2><p>{t('Public sample product images belong to the shared demo catalogue and are not a vendor-owned media library. Upload provider credentials remain server-side.', 'Les images des produits démo appartiennent au catalogue partagé et ne constituent pas une médiathèque vendeur. Les identifiants des fournisseurs d’envoi restent côté serveur.')}</p></section></>;
  }

  function renderStore() {
    return <>
      <div className="vp-page-heading"><div><p className="vp-kicker">{t('STOREFRONT SETUP', 'CONFIGURATION DE LA VITRINE')}</p><h1>{t('My storefront', 'Ma vitrine')}</h1><p>{t('Shape a private preview without changing any public store.', 'Préparez un aperçu privé sans modifier de boutique publique.')}</p></div><span className="vp-status-chip"><Clock3 size={14}/>{t('Preview only', 'Aperçu uniquement')}</span></div>
      <div className="vp-notice vp-notice-purple"><Store size={19}/><span>{t('No signed-in vendor is available. This editor changes only an in-memory preview; branding uploads, public visibility and store publishing are disabled.', 'Aucun vendeur n’est connecté. Cet éditeur ne modifie qu’un aperçu temporaire ; les images de marque, la visibilité publique et la publication sont désactivées.')}</span></div>
      <div className="vp-store-grid"><section className="vp-card"><div className="vp-card-heading"><div><h2>{t('Store profile preview', 'Aperçu du profil boutique')}</h2><p>{t('Only this preview changes; no store record is written.', 'Seul cet aperçu est modifié ; aucune boutique n’est enregistrée.')}</p></div><span className="vp-draft-icon"><Store size={18}/></span></div><form className="vp-product-form" onSubmit={saveStorePreview} autoComplete="off"><label>{t('Store name', 'Nom de la boutique')}<input value={storeDraft.name} onChange={(event) => { setStoreDraft((draft) => ({ ...draft, name: event.target.value })); setStorePreviewSaved(false); }} placeholder={t('Your store name', 'Nom de votre boutique')}/></label><label>{t('Short description', 'Description courte')}<textarea rows="3" value={storeDraft.description} onChange={(event) => { setStoreDraft((draft) => ({ ...draft, description: event.target.value })); setStorePreviewSaved(false); }} placeholder={t('What physical goods do you offer?', 'Quels biens physiques proposez-vous ?')}/></label><label>{t('Category', 'Catégorie')}<select value={storeDraft.category} onChange={(event) => { setStoreDraft((draft) => ({ ...draft, category: event.target.value })); setStorePreviewSaved(false); }}><option value="">{t('Choose a category', 'Choisir une catégorie')}</option>{catalogCategories.map((category) => <option key={category} value={category}>{category}</option>)}</select></label><label>{t('City or locality', 'Ville ou localité')}<input value={storeDraft.locality} onChange={(event) => { setStoreDraft((draft) => ({ ...draft, locality: event.target.value })); setStorePreviewSaved(false); }} placeholder={t('e.g. Yaoundé', 'ex. Yaoundé')}/></label><label>{t('Opening hours', 'Heures d’ouverture')}<input value={storeDraft.hours} onChange={(event) => { setStoreDraft((draft) => ({ ...draft, hours: event.target.value })); setStorePreviewSaved(false); }} placeholder={t('e.g. Mon–Sat, 9:00–17:00', 'ex. lun.–sam., 9 h–17 h')}/></label><label className="vp-form-wide">{t('Public contact link', 'Lien de contact public')}<input type="text" value={storeDraft.contact} onChange={(event) => { setStoreDraft((draft) => ({ ...draft, contact: event.target.value })); setStorePreviewSaved(false); }} placeholder={t('Contact destination', 'Destination de contact')}/><small>{t('Use placeholder text only; no contact destination is activated.', 'Utilisez uniquement un texte fictif ; aucune destination de contact n’est activée.')}</small></label><div className="vp-form-footer"><span>{t('No details are sent or saved. Public URLs and contact routing are inactive.', 'Aucune donnée n’est envoyée ou enregistrée. Les URL publiques et le contact restent inactifs.')}</span><div className="vp-form-actions"><button className="vp-secondary-button" type="button" onClick={resetStorePreview}>{t('Reset preview', 'Réinitialiser l’aperçu')}</button><button className="vp-primary-button" type="submit">{t('Update preview', 'Mettre à jour l’aperçu')}</button></div></div>{storePreviewSaved && <p className="vp-inline-notice" role="status">{t('Preview updated for this session only.', 'Aperçu mis à jour pour cette session uniquement.')}</p>}</form></section><section className="vp-store-preview-card"><div className="vp-store-cover"><span className="vp-store-avatar"><Store size={28}/></span><span className="vp-sample-badge">{t('PREVIEW', 'APERÇU')}</span></div><div className="vp-store-preview-content"><h2>{storeDraft.name || t('Your store name', 'Nom de votre boutique')}</h2><p>{storeDraft.description || t('Your storefront description will appear here.', 'La description de votre vitrine apparaîtra ici.')}</p><div className="vp-store-meta">{storeDraft.category && <span>{storeDraft.category}</span>}{storeDraft.locality && <span>{storeDraft.locality}</span>}{storeDraft.hours && <span>{storeDraft.hours}</span>}{storeDraft.contact && <span>{t('Contact link entered', 'Lien de contact saisi')}</span>}</div><div className="vp-store-unavailable"><Package size={17}/>{t('No vendor-owned products are connected.', 'Aucun produit vendeur n’est connecté.')}</div><small>{t('Contact link, public profile and sharing are not active.', 'Le lien de contact, le profil public et le partage ne sont pas activés.')}</small></div></section></div>
      <section className="vp-store-state-grid" aria-label={t('Store preview status', 'Statut de l’aperçu boutique')}><div><small>{t('Public URL', 'URL publique')}</small><b>{t('Not assigned', 'Non attribuée')}</b><span>{t('Canonical links are not active.', 'Les liens canoniques ne sont pas actifs.')}</span></div><div><small>{t('Visibility', 'Visibilité')}</small><b>{t('Private preview', 'Aperçu privé')}</b><span>{t('No public store changes are possible.', 'Aucune modification publique n’est possible.')}</span></div><div><small>{t('Branding images', 'Images de marque')}</small><b>{t('Unavailable', 'Indisponibles')}</b><span>{t('Uploads are not connected.', 'Les envois d’images ne sont pas connectés.')}</span></div><div><small>{t('Store record', 'Enregistrement boutique')}</small><b>{t('Not created', 'Non créé')}</b><span>{t('This preview is not a vendor store.', 'Cet aperçu n’est pas une boutique vendeur.')}</span></div></section>
      <section className="vp-card vp-boundary-card"><ShieldCheck size={21}/><div><h2>{t('Store hierarchy is part of the product model', 'La hiérarchie des boutiques fait partie du modèle produit')}</h2><p>{t('Whether sub-store controls appear in the pilot is still an open release decision. This preview does not create or alter store records.', 'L’affichage des sous-boutiques dans le pilote reste une décision de version ouverte. Cet aperçu ne crée ni ne modifie de boutique.')}</p></div></section>
    </>;
  }

  function renderOnboarding() {
    return <><div className="vp-page-heading"><div><p className="vp-kicker">{t('BECOME A VENDOR', 'DEVENIR VENDEUR')}</p><h1>{t('Vendor onboarding', 'Inscription vendeur')}</h1><p>{t('The application service is not connected. This page explains boundaries only; it does not start an application.', 'Le service d’inscription n’est pas connecté. Cette page explique les limites et ne démarre aucune demande.')}</p></div><span className="vp-status-chip"><Clock3 size={14}/>{t('Not available', 'Indisponible')}</span></div><div className="vp-notice vp-notice-amber"><LockKeyhole size={19}/><span>{t('No application, consent, identity details, business information or verification documents are collected or sent from this preview.', 'Aucune demande, aucun consentement, renseignement d’identité ou d’entreprise, ni document de vérification n’est recueilli ou envoyé depuis cet aperçu.')}</span></div><div className="vp-verification-grid"><section className="vp-card"><span className="vp-large-icon"><CircleUserRound size={26}/></span><h2>{t('One account, vendor access added', 'Un compte, avec un accès vendeur ajouté')}</h2><p>{t('Vendor access belongs to the shared account identity. This preview does not create a separate vendor identity or role.', 'L’accès vendeur s’ajoute à l’identité du compte commun. Cet aperçu ne crée ni identité vendeur distincte ni rôle.')}</p><span className="vp-status-chip">{t('Account service not connected', 'Service de compte non connecté')}</span></section><section className="vp-card"><span className="vp-large-icon vp-green-icon"><Store size={26}/></span><h2>{t('Profile and store setup', 'Profil et configuration de boutique')}</h2><p>{t('A private sample storefront editor is available in this session. It is not an application, does not create a store record and is not public.', 'Un éditeur de vitrine fictive est disponible pendant cette session. Ce n’est pas une demande ; aucun enregistrement n’est créé ni rendu public.')}</p><button type="button" className="vp-secondary-button" onClick={() => setSection('store')}>{t('Open storefront preview', 'Ouvrir l’aperçu de la vitrine')}<ArrowRight size={15}/></button></section></div><section className="vp-card vp-boundary-card"><div className="vp-boundary-mark"><ShieldCheck size={20}/></div><div><h2>{t('Application rules remain approval-gated', 'Les règles de candidature restent soumises à approbation')}</h2><p>{t('Required evidence, consent language, review roles, status transitions, timelines, appeals and commercial benefits are not implemented. Business verification and training certification are independent.', 'Les preuves requises, consentements, rôles de révision, transitions, délais, recours et avantages ne sont pas implémentés. La vérification d’entreprise et la certification de formation sont indépendantes.')}</p></div></section></>;
  }

  function renderAnalytics() {
    return <>
      <div className="vp-page-heading"><div><p className="vp-kicker">{t('MEASURE WHAT MATTERS', 'MESURER CE QUI COMPTE')}</p><h1>{t('Analytics', 'Analytique')}</h1><p>{t('Vendor-scoped reporting is not available in this preview.', 'Les rapports propres au vendeur ne sont pas disponibles dans cet aperçu.')}</p></div></div>
      <div className="vp-notice vp-notice-blue"><ShieldCheck size={19}/><span>{t('Privacy boundary: current public metrics are anonymous category/day aggregates. They cannot be attributed to a particular vendor or listing.', 'Limite de confidentialité : les statistiques publiques actuelles sont des agrégats anonymes par catégorie et par jour. Elles ne peuvent pas être attribuées à un vendeur ou une annonce.')}</span></div>
      <div className="vp-analytics-empty vp-card"><span className="vp-analytics-empty-icon"><ChartNoAxesColumnIncreasing size={30}/></span><h2>{t('Your analytics will appear here when the vendor platform is connected', 'Vos statistiques apparaîtront lorsque la plateforme vendeur sera connectée')}</h2><p>{t('No views, followers, inquiries, ratings or sales are fabricated for this demo.', 'Aucune vue, aucun abonné, demande, avis ou vente n’est inventé pour cette démo.')}</p><div className="vp-empty-metrics"><span><Eye size={16}/>{t('Product views', 'Vues produit')}<b>—</b></span><span><CircleUserRound size={16}/>{t('Followers', 'Abonnés')}<b>—</b></span><span><MessageSquareIcon/>{t('Vendor contacts', 'Contacts vendeur')}<b>—</b></span></div></div>
    </>;
  }

  function renderInquiries() {
    return <><div className="vp-page-heading"><div><p className="vp-kicker">{t('CUSTOMER CONTACT', 'CONTACT CLIENT')}</p><h1>{t('Inquiries', 'Demandes')}</h1><p>{t('A place for future vendor contact activity, without turning discovery into order management.', 'Un espace prévu pour les contacts vendeur, sans transformer la découverte en gestion de commandes.')}</p></div></div><div className="vp-notice vp-notice-blue"><MessageSquareText size={19}/><span>{t('The current public preview does not expose vendor identities, customer messages or inquiry records. Nothing is available to reply to or mark resolved.', 'L’aperçu public actuel n’expose ni identité vendeur, ni messages clients, ni demandes. Aucun élément ne peut recevoir de réponse ou être marqué comme résolu.')}</span></div><section className="vp-empty-panel"><span className="vp-large-icon"><MessageSquareText size={26}/></span><h2>{t('No inquiry inbox is connected', 'Aucune boîte de demandes n’est connectée')}</h2><p>{t('The documented experience uses direct vendor contact (including WhatsApp where enabled). Inquiry logging, replies and status updates require vendor accounts and approved integration endpoints.', 'L’expérience documentée privilégie le contact direct vendeur (dont WhatsApp si activé). Le suivi des demandes, les réponses et les statuts nécessitent des comptes vendeur et des API d’intégration approuvées.')}</p></section><section className="vp-card vp-boundary-card"><div className="vp-boundary-mark"><ShieldCheck size={20}/></div><div><h2>{t('No orders or checkout', 'Pas de commandes ni de paiement')}</h2><p>{t('Customers and vendors arrange any transaction directly. Simbiz does not provide an order inbox, checkout, payment processing or delivery management.', 'Les clients et vendeurs organisent directement toute transaction. Simbiz ne fournit ni boîte de commandes, ni paiement, ni gestion de livraison.')}</p></div></section></>;
  }

  function renderFeedback() {
    return <><div className="vp-page-heading"><div><p className="vp-kicker">{t('CUSTOMER FEEDBACK', 'RETOURS CLIENTS')}</p><h1>{t('Reviews & feedback', 'Avis et retours')}</h1><p>{t('Review tools are planned; moderation and account APIs are not connected.', 'Les outils d’avis sont prévus ; les API de modération et de compte ne sont pas connectées.')}</p></div></div><div className="vp-notice vp-notice-amber"><BadgeCheck size={19}/><span>{t('Ratings shown in public demo listings are synthetic. They are not this vendor’s score and should not be used as a trust claim.', 'Les notes des annonces démo sont synthétiques. Elles ne représentent pas la note de ce vendeur et ne constituent pas une preuve de confiance.')}</span></div><section className="vp-empty-panel"><span className="vp-large-icon"><BadgeCheck size={26}/></span><h2>{t('No vendor reviews are connected', 'Aucun avis vendeur n’est connecté')}</h2><p>{t('Review eligibility, moderation, replies and appeal rules remain part of the documented product backlog.', 'L’éligibilité aux avis, la modération, les réponses et les recours restent dans le backlog produit documenté.')}</p></section></>;
  }

  function renderVerification() {
    return <><div className="vp-page-heading"><div><p className="vp-kicker">{t('TRUST & BUSINESS STATUS', 'CONFIANCE ET STATUT COMMERCIAL')}</p><h1>{t('Business verification', 'Vérification d’entreprise')}</h1><p>{t('Understand the boundary before any real onboarding is opened.', 'Comprendre les limites avant l’ouverture de l’inscription réelle.')}</p></div><span className="vp-status-chip"><Clock3 size={14}/>{t('Unavailable', 'Indisponible')}</span></div><div className="vp-notice vp-notice-amber"><LockKeyhole size={19}/><span>{t('Do not upload identity, business or tax documents here. Verification intake and approved evidence requirements are not implemented.', 'N’envoyez ici aucun document d’identité, commercial ou fiscal. Le dépôt et les critères de vérification approuvés ne sont pas implémentés.')}</span></div><div className="vp-verification-grid"><section className="vp-card"><span className="vp-large-icon vp-green-icon"><ShieldCheck size={26}/></span><h2>{t('Business verification', 'Vérification d’entreprise')}</h2><p>{t('A future review of approved business or identity evidence. Exact evidence, review process, expiration and appeals await policy/legal approval.', 'Un futur examen de preuves commerciales ou d’identité approuvées. Les preuves, le processus, l’expiration et les recours attendent une approbation produit/juridique.')}</p><span className="vp-status-chip">{t('Not available in preview', 'Indisponible dans l’aperçu')}</span></section><section className="vp-card"><span className="vp-large-icon vp-violet-icon"><BadgeCheck size={26}/></span><h2>{t('Training certification', 'Certification de formation')}</h2><p>{t('A separate learning status. It is independent from business verification and does not prove business registration or product quality.', 'Un statut de formation distinct. Il est indépendant de la vérification d’entreprise et ne prouve ni l’immatriculation ni la qualité des produits.')}</p><span className="vp-status-chip">{t('Independent status', 'Statut indépendant')}</span></section></div></>;
  }

  function renderMarketing() {
    return <><div className="vp-page-heading"><div><p className="vp-kicker">{t('CONTENT WORKSPACE', 'ESPACE DE CONTENU')}</p><h1>{t('Marketing studio', 'Studio marketing')}</h1><p>{t('This capability is planned and governed separately.', 'Cette capacité est planifiée et encadrée séparément.')}</p></div><span className="vp-sample-badge">{t('PLANNED', 'PRÉVU')}</span></div><section className="vp-empty-panel"><span className="vp-large-icon vp-violet-icon"><Megaphone size={26}/></span><h2>{t('Not enabled in this build', 'Non activé dans cette version')}</h2><p>{t('AI providers, content rights, costs, safety review and disclosure policy require approval before marketing generation can be offered.', 'Les fournisseurs IA, droits de contenu, coûts, contrôles de sécurité et règles de divulgation doivent être approuvés avant toute génération marketing.')}</p></section></>;
  }

  function renderSettings() {
    return <><div className="vp-page-heading"><div><p className="vp-kicker">{t('PREFERENCES & ACCESS', 'PRÉFÉRENCES ET ACCÈS')}</p><h1>{t('Settings', 'Paramètres')}</h1><p>{t('Only the interface language is active in this preview.', 'Seule la langue de l’interface est active dans cet aperçu.')}</p></div></div><section className="vp-card vp-settings-card"><div className="vp-settings-row"><span className="vp-settings-icon"><Globe2 size={19}/></span><div><b>{t('Interface language', 'Langue de l’interface')}</b><small>{t('Available at launch: English and French', 'Langues prévues au lancement : anglais et français')}</small></div><select aria-label={t('Interface language', 'Langue de l’interface')} value={language} onChange={(event) => setLanguage(event.target.value)}><option value="en">English</option><option value="fr">Français</option></select></div><div className="vp-settings-row"><span className="vp-settings-icon"><CircleUserRound size={19}/></span><div><b>{t('Account profile', 'Profil du compte')}</b><small>{t('Sign-in and profile services are not connected.', 'Les services de connexion et de profil ne sont pas connectés.')}</small></div><span className="vp-status-chip">{t('Preview only', 'Aperçu uniquement')}</span></div><div className="vp-settings-row"><span className="vp-settings-icon"><Bell size={19}/></span><div><b>{t('Notifications', 'Notifications')}</b><small>{t('Notification preferences are not saved.', 'Les préférences de notification ne sont pas enregistrées.')}</small></div><span className="vp-status-chip">{t('Unavailable', 'Indisponible')}</span></div><div className="vp-settings-row"><span className="vp-settings-icon"><LockKeyhole size={19}/></span><div><b>{t('Privacy & security', 'Confidentialité et sécurité')}</b><small>{t('No authentication or personal profile data is active in this preview.', 'Aucune authentification ni donnée personnelle de profil n’est active dans cet aperçu.')}</small></div><span className="vp-status-chip">{t('Not connected', 'Non connecté')}</span></div><div className="vp-settings-row"><span className="vp-settings-icon"><Sparkles size={19}/></span><div><b>{t('Plans & subscriptions', 'Offres et abonnements')}</b><small>{t('Plan eligibility, pricing and subscription controls are not enabled.', 'L’éligibilité, les tarifs et les contrôles d’abonnement ne sont pas activés.')}</small></div><span className="vp-status-chip">{t('Not enabled', 'Non activé')}</span></div></section></>;
  }

  function renderHelp() {
    const faqs = [
      [t('Can I publish a product here?', 'Puis-je publier un produit ici ?'), t('No. Product writing is a local session draft only. The vendor write and media-upload APIs are not connected.', 'Non. La création est un brouillon local à cette session. Les API vendeur et d’envoi de médias ne sont pas connectées.')],
      [t('Does Simbiz handle customer payments or delivery?', 'Simbiz gère-t-il les paiements ou la livraison ?'), t('No. The platform supports discovery and direct vendor contact; it does not provide buyer checkout, product payments, order fulfilment or delivery management.', 'Non. La plateforme facilite la découverte et le contact direct ; elle ne gère ni paiement client, ni commande, ni exécution ou livraison.')],
      [t('Is business verification the same as training certification?', 'La vérification d’entreprise équivaut-elle à la certification de formation ?'), t('No. They are independent status dimensions. Neither is proof of the other.', 'Non. Ce sont deux statuts indépendants. Aucun ne prouve l’autre.')],
      [t('Will sample stats show my store performance?', 'Les statistiques démo reflètent-elles ma boutique ?'), t('No. Sample records are synthetic, and vendor-scoped analytics are not connected.', 'Non. Les données démo sont synthétiques et les statistiques propres au vendeur ne sont pas connectées.')],
    ];
    return <><div className="vp-page-heading"><div><p className="vp-kicker">{t('WE ARE HERE TO HELP', 'NOUS SOMMES LÀ POUR VOUS AIDER')}</p><h1>{t('Help & support', 'Aide et assistance')}</h1><p>{t('A few clear answers about this vendor portal preview.', 'Quelques réponses utiles sur cet aperçu du portail vendeur.')}</p></div></div><div className="vp-notice vp-notice-purple"><CircleHelp size={19}/><span>{t('Support tickets and private customer messaging are not connected in this build.', 'Les demandes d’assistance et messages privés des clients ne sont pas connectés dans cette version.')}</span></div><section className="vp-card vp-faq-card"><h2>{t('Frequently asked questions', 'Questions fréquentes')}</h2>{faqs.map(([question, answer]) => <details className="vp-faq" key={question}><summary>{question}<ChevronDown size={16}/></summary><p>{answer}</p></details>)}</section></>;
  }

  function renderSection() {
    if (section === 'overview') return renderOverview();
    if (section === 'store') return renderStore();
    if (section === 'products') return renderProducts();
    if (section === 'media') return renderMedia();
    if (section === 'onboarding') return renderOnboarding();
    if (section === 'analytics') return renderAnalytics();
    if (section === 'inquiries') return renderInquiries();
    if (section === 'feedback') return renderFeedback();
    if (section === 'verification') return renderVerification();
    if (section === 'marketing') return renderMarketing();
    if (section === 'settings') return renderSettings();
    return renderHelp();
  }

  if (!workspace) return renderAuth();

  return <div className="vp-shell">
    <aside className="vp-sidebar">
      <div className="vp-brand"><span className="vp-brand-mark"><Store size={21}/></span><span>vitrigo<small>by simbiz</small></span></div>
      <div className="vp-workspace-label"><span className="vp-workspace-avatar"><Store size={18}/></span><span><b>{t('Vendor workspace', 'Espace vendeur')}</b><small>{t('Demo account · not signed in', 'Compte démo · non connecté')}</small></span></div>
      <nav className="vp-side-nav" aria-label={t('Vendor portal navigation', 'Navigation du portail vendeur')}>
        {menu.map(({ id, en, fr, icon: Icon, planned }) => <button type="button" className={`vp-nav-link ${section === id ? 'is-active' : ''}`} key={id} onClick={() => { setSection(id); setStatusMessage(''); }} aria-current={section === id ? 'page' : undefined} title={t(en, fr)}><Icon size={18}/><span>{t(en, fr)}</span>{planned && <small>{t('Soon', 'Bientôt')}</small>}</button>)}
      </nav>
      <div className="vp-sidebar-bottom"><div className="vp-sidebar-note"><ShieldCheck size={17}/><span>{t('No real vendor account is connected.', 'Aucun compte vendeur réel n’est connecté.')}</span></div><button type="button" className="vp-exit-button" onClick={onBack}><ArrowLeft size={17}/>{t('Back to discovery', 'Retour à la découverte')}</button></div>
    </aside>
    <main className="vp-main">
      <header className="vp-topbar"><div className="vp-mobile-brand"><span className="vp-brand-mark"><Store size={18}/></span><b>vitrigo</b></div><div className="vp-breadcrumb"><span>{t('Vendor workspace', 'Espace vendeur')}</span><span>/</span><b>{t(activeMenu.en, activeMenu.fr)}</b></div><div className="vp-top-actions"><label className="vp-language-select"><Globe2 size={15}/><select aria-label={t('Choose language', 'Choisir la langue')} value={language} onChange={(event) => setLanguage(event.target.value)}><option value="en">EN</option><option value="fr">FR</option></select><ChevronDown size={14}/></label><span className="vp-profile-chip"><span className="vp-profile-avatar"><CircleUserRound size={17}/></span><span>{t('Preview', 'Aperçu')}</span></span><button className="vp-exit-icon" type="button" onClick={onBack} aria-label={t('Exit vendor portal', 'Quitter le portail vendeur')}><ArrowLeft size={18}/></button></div></header>
      <div className="vp-content">
        <div className="vp-session-banner" role="status"><span className="vp-banner-dot"/><span>{t('DEMO SESSION · No account, private data or changes are saved.', 'SESSION DÉMO · Aucun compte, donnée privée ou changement n’est enregistré.')}</span></div>
        {statusMessage && <div className="vp-toast" role="status"><Check size={16}/>{statusMessage}<button type="button" aria-label={t('Dismiss message', 'Fermer le message')} onClick={() => setStatusMessage('')}><X size={15}/></button></div>}
        {renderSection()}
        <footer className="vp-footer"><span>© 2026 Simbiz Vitrigo</span><span>{t('Physical-goods discovery · Direct vendor contact', 'Découverte de biens physiques · Contact direct vendeur')}</span><button type="button" onClick={onBack}>{t('Return to discovery', 'Retourner à la découverte')}<ExternalLink size={14}/></button></footer>
      </div>
    </main>
  </div>;
}

function StatCard({ icon, label, value, detail, tone }) {
  return <article className="vp-stat-card"><span className={`vp-stat-icon vp-tone-${tone}`}>{icon}</span><div><small>{label}</small><strong>{value}</strong><span>{detail}</span></div></article>;
}

function PortalEmpty({ title, body, role = 'status' }) {
  return <div className="vp-table-empty" role={role} aria-live={role === 'status' ? 'polite' : undefined}><Package size={23}/><strong>{title}</strong>{body && <p>{body}</p>}</div>;
}

function MessageSquareIcon() {
  return <MessageSquareText size={16}/>;
}
