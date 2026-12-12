import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  ArrowDownUp, ArrowRight, BadgeCheck, Bookmark, Check, ChevronDown, Download,
  CircleHelp, Compass, Grid2X2, Heart, Home, Leaf, MapPin,
  MessageCircle, Plus, Search, ShieldCheck, SlidersHorizontal,
  Sparkles, Store, Share2, X
} from 'lucide-react';
import './styles.css';
import { isValidPriceRange } from './utils/price-range.js';
import { readSavedLanguage, translate, writeSavedLanguage } from './utils/language.js';
import { createProductUrl, createStoreUrl, parseProductIdFromUrl, parseStoreSlugFromUrl, sharePublicUrl } from './utils/public-links.js';
import { getFilterableCategoryAttributes, serializeAttributeFilter, slugifyCategory } from './utils/category-filter.js';
import { getApiErrorMessage } from './utils/api-errors.js';

const API_BASE = '/api/v1';
const LanguageContext = createContext(null);

function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used within LanguageProvider');
  return context;
}

function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => readSavedLanguage({ getItem: (key) => window.localStorage.getItem(key) }));
  useEffect(() => {
    writeSavedLanguage(language, { setItem: (key, value) => window.localStorage.setItem(key, value) });
    document.documentElement.lang = language;
  }, [language]);
  const t = (sourceText) => translate(language, sourceText);
  return <LanguageContext.Provider value={{ language, setLanguage, t }}>{children}</LanguageContext.Provider>;
}


const categories = [
  { name: 'All goods', icon: Grid2X2 },
  { name: 'Electronics', icon: '📱' },
  { name: 'Fashion', icon: '🧵' },
  { name: 'Home & living', icon: '🪴' },
  { name: 'Food & pantry', icon: '🥭' },
  { name: 'Beauty', icon: '✨' },
  { name: 'Handmade', icon: '🧺' },
];
const attributeLabelMessages = {
  brand: 'Brand', condition: 'Condition', warranty_months: 'Warranty months',
  size: 'Size', color: 'Color', material: 'Material', finish: 'Finish',
  unit: 'Unit', origin: 'Origin', freshness: 'Freshness', size_ml: 'Volume (ml)', handmade: 'Handmade',
};

const formatPrice = (amount, language = 'en') => new Intl.NumberFormat(language === 'fr' ? 'fr-CM' : 'en-CM').format(amount);
const formatAvailability = (value, t) => t(({
  in_stock: 'Available from vendor',
  out_of_stock: 'Currently unavailable',
  pre_order: 'Available for pre-order',
  discontinued: 'No longer listed by vendor',
}[value] ?? 'Availability not provided'));
const formatUpdatedAt = (value, language, t) => value
  ? `${t('Updated')} ${new Intl.DateTimeFormat(language === 'fr' ? 'fr-CM' : 'en-CM', { dateStyle: 'medium' }).format(new Date(value))}`
  : t('Update date not provided');


function Brand() {
  return <div className="brand-lockup"><div className="brand-mark"><Leaf size={20} strokeWidth={2.4} /></div><div><strong>simbiz<span>.</span></strong><small>vitrigo</small></div></div>;
}

function Sidebar({ active, setActive, onVendor, savedCount }) {
  const { t } = useLanguage();
  return <aside className="sidebar">
    <Brand />
    <button className={`side-link ${active === 'For you' ? 'selected' : ''}`} onClick={() => setActive('For you')}><Home size={19} /> {t('For you')}</button>
    <button className={`side-link ${active === 'Following' ? 'selected' : ''}`} onClick={() => setActive('Following')}><Heart size={19} /> {t('Following')}</button>
    <button className={`side-link ${active === 'Explore' ? 'selected' : ''}`} onClick={() => setActive('Explore')}><Compass size={19} /> {t('Explore')}</button>
    <button className={`side-link ${active === 'Saved' ? 'selected' : ''}`} onClick={() => setActive('Saved')}><Bookmark size={19} /> {t('Saved')} <span className="side-count">{savedCount}</span></button>
    <div className="side-divider" />
    <p className="side-eyebrow">{t('YOUR NEIGHBOURHOOD')}</p>
    <button className="location-side"><MapPin size={17} /><span><b>Yaoundé, CM</b><small>{t('Change location')}</small></span><ChevronDown size={15} /></button>
    <div className="vendor-promo"><div className="promo-icon"><Store size={20} /></div><b>{t('Your products deserve')}<br/>{t('to be discovered.')}</b><p>{t('Set up a storefront and meet your next customer.')}</p><button onClick={onVendor}>{t('Become a vendor')} <ArrowRight size={15} /></button></div>
    <div className="side-footer"><span>{t('About')}</span><span>{t('Community rules')}</span><span>{t('Help centre')}</span><small>© 2026 Simbiz Vitrigo</small></div>
  </aside>;
}

function Header({ query, setQuery, onVendor, onInstall, searchInputRef }) {
  const { language, setLanguage, t } = useLanguage();
  return <header className="topbar">
    <div className="mobile-brand"><Brand /></div>
    <div className="search-box"><Search size={18} /><input ref={searchInputRef} aria-label={t('Search products and stores')} value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('Search products, stores, or a little inspiration...')} />{query && <button className="search-clear" aria-label={t('Clear search')} onClick={() => setQuery('')}><X size={15}/></button>}<kbd>Ctrl K</kbd></div>
    <div className="header-actions"><label className="language-control"><span className="visually-hidden">{t('Choose language')}</span><select aria-label={t('Choose language')} value={language} onChange={(event) => setLanguage(event.target.value)}><option value="en">English</option><option value="fr">Français</option></select></label><button className="location-mobile"><MapPin size={16}/><span>Yaoundé</span><ChevronDown size={14}/></button>{onInstall && <button className="install-button" onClick={onInstall}><Download size={15}/> {t('Install')}</button>}<button className="help-button" aria-label={t('Help')}><CircleHelp size={19}/></button><button className="sign-in" onClick={onVendor}>{t('Sign in')}</button><button className="avatar-button" onClick={onVendor}>A</button></div>
  </header>;
}

function ProductCard({ product, liked, saved, onLike, onSave, onOpen }) {
  const { language, t } = useLanguage();
  return <article className="product-card">
    <button className="product-image-button" onClick={onOpen} aria-label={`${t('View product')} ${product.name}`}>
      <img src={product.image} alt={product.image_alt_text || product.name} loading="lazy" />
      <span className="product-tag">{product.tag}</span>
    </button>
    <button className={`save-btn ${saved ? 'active' : ''}`} onClick={(e) => { e.stopPropagation(); onSave(); }} aria-label={saved ? `${t('Remove saved product')} ${product.name}` : `${t('Save product')} ${product.name}`} aria-pressed={saved}><Bookmark size={17} fill={saved ? 'currentColor' : 'none'} /></button>
    <div className="product-info">
      <div className="product-vendor"><span className="vendor-dot">{product.store[0]}</span><span>{product.store}</span><BadgeCheck size={14} className="verified-icon" /></div>
      <button className="product-title" onClick={onOpen}>{product.name}</button>
      <div className="product-meta"><span className="product-price">{formatPrice(product.price, language)} <small>FCFA</small></span><span className="product-rating">★ {product.rating} <small>({product.reviews})</small></span></div>
      <div className="product-location"><MapPin size={13}/>{product.distance}, {product.city}</div>
      <button className={`like-line ${liked ? 'liked' : ''}`} onClick={onLike} aria-label={liked ? `${t('Liked')} ${product.name}` : `${t('Like this find')} ${product.name}`} aria-pressed={liked}><Heart size={15} fill={liked ? 'currentColor' : 'none'} />{liked ? t('Liked') : t('Like this find')}</button>
    </div>
  </article>;
}

function useDialogKeyboard(onClose, dialogRef) {
  const onCloseRef = useRef(onClose);
  useEffect(() => { onCloseRef.current = onClose; }, [onClose]);
  useEffect(() => {
    const previouslyFocused = document.activeElement;
    const getFocusable = () => [...(dialogRef.current?.querySelectorAll('button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled])') ?? [])];
    const itemsAtOpen = getFocusable();
    (itemsAtOpen[0] ?? dialogRef.current)?.focus();
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key !== 'Tab') return;
      const items = getFocusable();
      if (!items.length) {
        event.preventDefault();
        dialogRef.current?.focus();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const focusIsInside = dialogRef.current?.contains(document.activeElement);
      if (event.shiftKey && (document.activeElement === first || !focusIsInside)) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && (document.activeElement === last || !focusIsInside)) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      if (previouslyFocused?.isConnected) previouslyFocused.focus?.();
    };
  }, [dialogRef]);
}

function ProductModal({ product, onClose, onContact, onStore, onShare, modalRef }) {
  const { language, t } = useLanguage();
  if (!product) return null;
  const attributes = Object.entries(product.attributes ?? {});
  const variants = product.variants ?? [];
  const primaryMedia = product.media?.find(({ is_primary: isPrimary }) => isPrimary) ?? product.media?.[0];
  return <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
    <section ref={modalRef} className="product-modal" role="dialog" aria-modal="true" aria-label={product.name} tabIndex={-1}>
      <button className="modal-close" onClick={onClose} aria-label={t('Close')}><X size={20}/></button>
      <div className="modal-photo"><img src={primaryMedia?.url ?? product.image} alt={primaryMedia?.alt_text ?? product.name}/><span className="product-tag">{product.tag}</span></div>
      <div className="modal-copy"><button className="product-vendor vendor-link" onClick={() => onStore(product)}><span className="vendor-dot">{product.store[0]}</span><span>{product.store}</span><BadgeCheck size={14} className="verified-icon" /></button><h2>{product.name}</h2><div className="modal-price">{formatPrice(product.price, language)} <span>FCFA</span></div><div className="modal-rating">★ {product.rating} <span>· {product.reviews} {t('reviews')}</span></div><p className="availability-state" data-state={product.availability}>{formatAvailability(product.availability, t)} · {formatUpdatedAt(product.updated_at, language, t)}</p><p className="modal-description">{product.description || t('The vendor has not added a description yet.')}</p>{attributes.length > 0 && <div className="attribute-list"><strong>{t('Product details')}</strong>{attributes.map(([key, value]) => <div key={key}><span>{key.replaceAll('_', ' ')}</span><b>{Array.isArray(value) ? value.join(', ') : String(value)}</b></div>)}</div>}{variants.length > 0 && <div className="attribute-list"><strong>{t('Available options')}</strong>{variants.map((variant) => <div key={variant.id}><span>{variant.name}</span><b>{variant.price === null ? t('Ask vendor') : `${formatPrice(variant.price, language)} ${variant.currency}`}</b></div>)}</div>}<div className="vendor-detail"><div className="seller-avatar">{product.seller.split(' ').map(x=>x[0]).join('')}</div><div><b>{product.seller}</b><small><MapPin size={12}/> {product.distance}, {product.city}</small></div><span className="seller-note">{t('Local vendor')}</span></div><div className="product-modal-actions"><button className="contact-button" onClick={() => onContact(product)}><MessageCircle size={17}/> {t('Contact vendor')} <ArrowRight size={16}/></button><button className="share-product-button" onClick={() => onShare(product)}><Share2 size={16}/> {t('Share product')}</button></div><p className="transaction-note"><ShieldCheck size={15}/> {t('You and the vendor arrange any transaction directly. Simbiz doesn’t process product payments or manage delivery.')}</p></div>
    </section>
  </div>;
}

function StoreModal({ storeSlug, onClose, onProduct, onShare }) {
  const { language, t } = useLanguage();
  const [state, setState] = useState({ status: 'loading', store: null });
  const [requestAttempt, setRequestAttempt] = useState(0);
  const dialogRef = useRef(null);
  useDialogKeyboard(onClose, dialogRef);
  useEffect(() => {
    const controller = new AbortController();
    fetch(`${API_BASE}/stores/${encodeURIComponent(storeSlug)}`, { signal: controller.signal })
      .then((response) => { if (!response.ok) throw new Error('Store request failed'); return response.json(); })
      .then(({ data }) => setState({ status: 'ready', store: data }))
      .catch((error) => { if (error.name !== 'AbortError') setState({ status: 'error', store: null }); });
    return () => controller.abort();
  }, [storeSlug, requestAttempt]);

  return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <section ref={dialogRef} className="small-modal store-modal" role="dialog" aria-modal="true" aria-label={t('Store details')} tabIndex={-1}>
      <button className="modal-close" onClick={onClose} aria-label={t('Close')}><X size={20}/></button>
      {state.status === 'loading' && <><div className="loading-mark"/><h2>{t('Opening store…')}</h2></>}
      {state.status === 'error' && <><div className="modal-symbol"><CircleHelp size={24}/></div><h2>{t('Store unavailable')}</h2><p className="small-modal-desc">{t('This public store could not be loaded.')}</p><button className="share-product-button" onClick={() => { setState({ status: 'loading', store: null }); setRequestAttempt((attempt) => attempt + 1); }}>{t('Try again')}</button></>}
      {state.status === 'ready' && <><p className="section-kicker">{t('PUBLIC STOREFRONT')}</p><h2>{state.store.name}</h2><button className="share-product-button" onClick={() => onShare(state.store.slug)}><Share2 size={16}/> {t('Share store')}</button><p className="small-modal-desc">{state.store.seller} · {state.store.locality}, {state.store.city}</p><div className="store-product-list">{state.store.products.map((product) => <button className="store-product-link" key={product.id} onClick={() => onProduct(product)}><span>{product.name}</span><b>{formatPrice(product.price, language)} FCFA</b></button>)}</div><p className="transaction-note"><ShieldCheck size={15}/> {t('Contact the vendor directly. Simbiz does not process payments or manage delivery.')}</p></>}
    </section>
  </div>;
}

function StoreSearchResults({ stores, meta, status, onOpen, onPage, onRetry }) {
  const { t } = useLanguage();
  if (status === 'idle') return null;
  return <section className="store-search-section" aria-labelledby="store-results-title"><div className="section-heading"><div><p className="section-kicker">{t('PUBLIC STORES')}</p><h2 id="store-results-title">{t('Store results')}</h2></div></div>
    {status === 'loading' && <p className="store-search-state" role="status">{t('Searching public stores…')}</p>}
    {status === 'error' && <div className="store-search-state" role="alert"><p>{t('Public store search is temporarily unavailable.')}</p><button type="button" onClick={onRetry}>{t('Try again')}</button></div>}
    {status === 'ready' && !stores.length && <p className="store-search-state">{t('No public stores matched your search.')}</p>}
    {status === 'ready' && stores.length > 0 && <><div className="store-search-grid">{stores.map((store) => <button className="store-search-card" key={store.slug} onClick={() => onOpen(store)}><span className="vendor-dot">{store.name[0]}</span><span className="store-search-copy"><b>{store.name}</b><small>{store.seller} · {store.locality}, {store.city}</small></span><span className="store-search-count">{store.product_count} {t('goods')}</span></button>)}</div>{meta?.total_pages > 1 && <nav className="pagination-controls" aria-label={t('Store result pages')}><button type="button" onClick={() => onPage(meta.page - 1)} disabled={meta.page <= 1}>{t('Previous')}</button><span aria-live="polite">{t('Page')} {meta.page} {t('of')} {meta.total_pages}</span><button type="button" onClick={() => onPage(meta.page + 1)} disabled={!meta.has_next}>{t('Next')}</button></nav>}</>}
  </section>;
}

function PaginationControls({ meta, onPage }) {
  const { t } = useLanguage();
  if (!meta || meta.total_pages <= 1) return null;
  return <nav className="pagination-controls" aria-label={t('Catalogue pages')}>
    <button type="button" onClick={() => onPage(meta.page - 1)} disabled={meta.page <= 1}>{t('Previous')}</button>
    <span aria-live="polite">{t('Page')} {meta.page} {t('of')} {meta.total_pages}</span>
    <button type="button" onClick={() => onPage(meta.page + 1)} disabled={!meta.has_next}>{t('Next')}</button>
  </nav>;
}

function VendorModal({ onClose }) {
  const { t } = useLanguage();
  const dialogRef = useRef(null);
  useDialogKeyboard(onClose, dialogRef);
  return <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}><section ref={dialogRef} className="small-modal" role="dialog" aria-modal="true" aria-label={t('Vendor access')} tabIndex={-1}><button className="modal-close" onClick={onClose} aria-label={t('Close')}><X size={20}/></button><div className="modal-symbol"><Store size={24}/></div><p className="section-kicker">{t('SELL WITH SIMBIZ')}</p><h2>{t('Bring your good things')}<br/>{t('to the neighbourhood.')}</h2><p className="small-modal-desc">{t('Vendor onboarding is part of the next build milestone. This preview uses sample listings and isn’t connected to accounts yet.')}</p><div className="notice-box"><Sparkles size={17}/><span>{t('Join the pilot waitlist and we’ll let you know when vendor setup opens.')}</span></div><label className="email-label" htmlFor="vendor-email">{t('Email address')}</label><div className="email-row"><input id="vendor-email" type="email" placeholder="you@example.com"/><button onClick={onClose}>{t('Notify me')} <ArrowRight size={15}/></button></div><small className="demo-footnote">{t('Demo only — your email won’t be sent or stored.')}</small></section></div>;
}

function App() {
  const { language, t } = useLanguage();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All goods');
  const [feed, setFeed] = useState('For you');
  const [products, setProducts] = useState([]);
  const [productMeta, setProductMeta] = useState(null);
  const [productPage, setProductPage] = useState(1);
  const [stores, setStores] = useState([]);
  const [storeMeta, setStoreMeta] = useState(null);
  const [storeSearchStatus, setStoreSearchStatus] = useState('idle');
  const [storePage, setStorePage] = useState(1);
  const [apiCategories, setApiCategories] = useState(categories.map(({ name }) => name));
  const [apiState, setApiState] = useState('loading');
  const [apiErrorCode, setApiErrorCode] = useState('');
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [installPrompt, setInstallPrompt] = useState(null);
  const [updateAvailable, setUpdateAvailable] = useState(false);
  const [networkAttempt, setNetworkAttempt] = useState(0);
  const productModalRef = useRef(null);
  const searchInputRef = useRef(null);
  const lastFocusedElementRef = useRef(null);
  const [liked, setLiked] = useState(['2', '4']);
  const [saved, setSaved] = useState(['1', '3', '6']);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [deepLinkProductId, setDeepLinkProductId] = useState(() => parseProductIdFromUrl(window.location.href));
  const [sharedProductStatus, setSharedProductStatus] = useState('idle');
  const [productLinkAttempt, setProductLinkAttempt] = useState(0);
  const closeProduct = useCallback(() => {
    setSelectedProduct(null);
    setDeepLinkProductId(null);
    setSharedProductStatus('idle');
    const url = new URL(window.location.href);
    url.searchParams.delete('product');
    window.history.replaceState({}, '', url);
  }, []);
  const closeStore = useCallback(() => {
    setSelectedStoreSlug(null);
    const url = new URL(window.location.href);
    url.searchParams.delete('store');
    window.history.replaceState({}, '', url);
  }, []);
  function openStore(storeSlug) {
    setSelectedStoreSlug(storeSlug);
    setSelectedProduct(null);
    setDeepLinkProductId(null);
    window.history.pushState({ storeSlug }, '', createStoreUrl(storeSlug, window.location.href));
  }
  const [selectedStoreSlug, setSelectedStoreSlug] = useState(() => parseProductIdFromUrl(window.location.href) ? null : parseStoreSlugFromUrl(window.location.href));
  const [vendorOpen, setVendorOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [sortOpen, setSortOpen] = useState(false);
  const [sort, setSort] = useState('Recommended');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [availability, setAvailability] = useState('');
  const [attributeSchema, setAttributeSchema] = useState(null);
  const [attributeKey, setAttributeKey] = useState('');
  const [attributeValue, setAttributeValue] = useState('');
  const [priceDraft, setPriceDraft] = useState({ min: '', max: '' });
  const [filterOpen, setFilterOpen] = useState(false);
  const [priceError, setPriceError] = useState('');
  const attributeFilter = serializeAttributeFilter(attributeKey, attributeValue, attributeSchema);
  const filterableAttributes = useMemo(() => getFilterableCategoryAttributes(attributeSchema), [attributeSchema]);

  useEffect(() => {
    fetch(`${API_BASE}/categories`)
      .then((response) => { if (!response.ok) throw new Error('Category request failed'); return response.json(); })
      .then(({ data }) => setApiCategories(data))
      .catch(() => setApiCategories(['All goods', ...new Set(products.map(({ category: itemCategory }) => itemCategory))]));
  }, []);

  useEffect(() => {
    const focusSearch = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', focusSearch);
    return () => window.removeEventListener('keydown', focusSearch);
  }, []);

  useEffect(() => {
    let mounted = true;
    let registration;
    let installingWorker;
    const updateOnline = () => { setIsOnline(navigator.onLine); if (navigator.onLine) setNetworkAttempt((attempt) => attempt + 1); };
    const onWorkerStateChange = () => {
      if (mounted && installingWorker?.state === 'installed' && navigator.serviceWorker.controller) setUpdateAvailable(true);
    };
    const onUpdateFound = () => {
      installingWorker = registration?.installing;
      installingWorker?.addEventListener('statechange', onWorkerStateChange);
    };
    window.addEventListener('online', updateOnline);
    window.addEventListener('offline', updateOnline);
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').then((currentRegistration) => {
        if (!mounted) return;
        registration = currentRegistration;
        if (registration.waiting && navigator.serviceWorker.controller) setUpdateAvailable(true);
        registration.addEventListener('updatefound', onUpdateFound);
        if (registration.installing) onUpdateFound();
        registration.update().catch(() => {});
      }).catch(() => {});
    }
    const onBeforeInstallPrompt = (event) => { event.preventDefault(); setInstallPrompt(event); };
    const onInstalled = () => setInstallPrompt(null);
    window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      mounted = false;
      registration?.removeEventListener('updatefound', onUpdateFound);
      installingWorker?.removeEventListener('statechange', onWorkerStateChange);
      window.removeEventListener('online', updateOnline);
      window.removeEventListener('offline', updateOnline);
      window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  async function installApp() {
    if (!installPrompt) return;
    try {
      await installPrompt.prompt();
    } catch {
      // Browser installation may be unavailable or dismissed without a usable result.
    } finally {
      setInstallPrompt(null);
    }
  }

  async function applyAppUpdate() {
    if (!('serviceWorker' in navigator)) return;
    try {
      const registration = await navigator.serviceWorker.getRegistration();
      if (!registration?.waiting) {
        setUpdateAvailable(false);
        return;
      }
      navigator.serviceWorker.addEventListener('controllerchange', () => window.location.reload(), { once: true });
      registration.waiting.postMessage({ type: 'SKIP_WAITING' });
    } catch {
      setUpdateAvailable(false);
    }
  }

  useEffect(() => {
    const syncProductFromUrl = () => {
      const productId = parseProductIdFromUrl(window.location.href);
      const storeSlug = productId ? null : parseStoreSlugFromUrl(window.location.href);
      setDeepLinkProductId(productId);
      setSelectedStoreSlug(storeSlug);
      if (!productId) setSelectedProduct(null);
    };
    window.addEventListener('popstate', syncProductFromUrl);
    return () => window.removeEventListener('popstate', syncProductFromUrl);
  }, []);

  useEffect(() => {
    if (!deepLinkProductId) {
      setSelectedProduct(null);
      setSharedProductStatus('idle');
      return undefined;
    }
    const controller = new AbortController();
    setSharedProductStatus('loading');
    fetch(`${API_BASE}/products/${encodeURIComponent(deepLinkProductId)}`, { signal: controller.signal })
      .then((response) => { if (!response.ok) throw new Error('Product request failed'); return response.json(); })
      .then(({ data }) => { setSelectedProduct(data); setSharedProductStatus('ready'); })
      .catch((error) => { if (error.name !== 'AbortError') { setSelectedProduct(null); setSharedProductStatus('error'); } });
    return () => controller.abort();
  }, [deepLinkProductId, productLinkAttempt]);

  useEffect(() => {
    if (!selectedProduct) return undefined;
    lastFocusedElementRef.current = document.activeElement;
    const focusable = () => productModalRef.current?.querySelectorAll('button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])') ?? [];
    const firstFocusable = focusable()[0];
    firstFocusable?.focus();
    const onKeyDown = (event) => {
      if (event.key === 'Escape') { event.preventDefault(); closeProduct(); }
      if (event.key === 'Tab') {
        const items = [...focusable()];
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        const focusIsInside = productModalRef.current?.contains(document.activeElement);
        if (event.shiftKey && (document.activeElement === first || !focusIsInside)) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && (document.activeElement === last || !focusIsInside)) { event.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      lastFocusedElementRef.current?.focus?.();
    };
  }, [selectedProduct, closeProduct]);

  useEffect(() => {
    setProductPage(1);
  }, [query, category, minPrice, maxPrice, availability, attributeFilter, sort, feed]);

  useEffect(() => {
    setAttributeKey('');
    setAttributeValue('');
    setAttributeSchema(null);
    if (category === 'All goods') return undefined;

    const controller = new AbortController();
    fetch(`${API_BASE}/categories/${encodeURIComponent(slugifyCategory(category))}`, { signal: controller.signal })
      .then((response) => { if (!response.ok) throw new Error('Category schema request failed'); return response.json(); })
      .then(({ data }) => setAttributeSchema(data.attribute_schema ?? null))
      .catch((error) => { if (error.name !== 'AbortError') setAttributeSchema(null); });
    return () => controller.abort();
  }, [category]);

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      const params = new URLSearchParams();
      if (query.trim()) params.set('q', query.trim());
      if (category !== 'All goods') params.set('category', category);
      if (minPrice !== '') params.set('minPrice', minPrice);
      if (maxPrice !== '') params.set('maxPrice', maxPrice);
      if (availability !== '') params.set('availability', availability);
      if (attributeFilter !== '') params.set('attribute', attributeFilter.trim());
      params.set('page', productPage);
      params.set('sort', sort === 'Price: low to high' ? 'price_asc' : sort === 'Top rated' ? 'rating_desc' : 'recommended');
      setApiState('loading');
      setApiErrorCode('');
      fetch(`${API_BASE}/products?${params.toString()}`, { signal: controller.signal })
        .then(async (response) => {
          const body = await response.json();
          if (!response.ok) {
            const error = new Error('Catalogue request failed');
            error.code = body.error?.code;
            throw error;
          }
          return body;
        })
        .then(({ data, meta }) => { setProducts(data); setProductMeta(meta ?? null); setApiState('ready'); })
        .catch((error) => { if (error.name !== 'AbortError') { setApiErrorCode(error.code ?? 'SERVICE_UNAVAILABLE'); setApiState('error'); } });
    }, 220);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [query, category, minPrice, maxPrice, availability, attributeFilter, sort, networkAttempt, productPage]);

  useEffect(() => {
    const trimmedQuery = query.trim();
    if (!trimmedQuery) {
      setStores([]);
      setStoreMeta(null);
      setStoreSearchStatus('idle');
      setStorePage(1);
      return undefined;
    }
    const controller = new AbortController();
    setStoreSearchStatus('loading');
    fetch(`${API_BASE}/stores?q=${encodeURIComponent(trimmedQuery)}&page=${storePage}&limit=5`, { signal: controller.signal })
      .then((response) => { if (!response.ok) throw new Error('Store request failed'); return response.json(); })
      .then(({ data, meta }) => { setStores(data); setStoreMeta(meta ?? null); setStoreSearchStatus('ready'); })
      .catch((error) => { if (error.name !== 'AbortError') { setStores([]); setStoreMeta(null); setStoreSearchStatus('error'); } });
    return () => controller.abort();
  }, [query, networkAttempt, storePage]);

  useEffect(() => {
    setStorePage(1);
  }, [query]);

  const visibleProducts = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    let results = products.filter((p) => {
      const inCategory = category === 'All goods' || p.category === category;
      const inQuery = !normalized || `${p.name} ${p.store} ${p.category} ${p.city} ${p.distance}`.toLowerCase().includes(normalized);
      const inFeed = feed !== 'Following' || ['1', '3', '5', '7'].includes(p.id);
      const inSaved = feed !== 'Saved' || saved.includes(p.id);
      const inMinPrice = minPrice === '' || p.price >= Number(minPrice);
      const inMaxPrice = maxPrice === '' || p.price <= Number(maxPrice);
      const inAvailability = availability === '' || p.availability === availability;
      return inCategory && inQuery && inFeed && inSaved && inMinPrice && inMaxPrice && inAvailability;
    });
    if (sort === 'Price: low to high') results = [...results].sort((a,b) => a.price - b.price);
    if (sort === 'Top rated') results = [...results].sort((a,b) => b.rating - a.rating);
    return results;
  }, [products, category, query, feed, saved, sort, minPrice, maxPrice, availability]);

  function showToast(message) { setToast(message); window.clearTimeout(showToast.timer); showToast.timer = window.setTimeout(() => setToast(''), 3000); }
  function openProduct(product) {
    setSelectedProduct(product);
    setSelectedStoreSlug(null);
    setDeepLinkProductId(String(product.id));
    window.history.pushState({ productId: product.id }, '', createProductUrl(product.id, window.location.href));
  }
  async function shareProduct(product) {
    try {
      const result = await sharePublicUrl(createProductUrl(product.id, window.location.href));
      showToast(result === 'copied' ? t('Product link copied.') : result === 'shared' ? t('Product link shared.') : t('Sharing is not available in this browser.'));
    } catch (error) {
      if (error.name !== 'AbortError') showToast(t('Could not share this product link.'));
    }
  }
  async function shareStore(storeSlug) {
    try {
      const result = await sharePublicUrl(createStoreUrl(storeSlug, window.location.href));
      showToast(result === 'copied' ? t('Store link copied.') : result === 'shared' ? t('Store link shared.') : t('Sharing is not available in this browser.'));
    } catch (error) {
      if (error.name !== 'AbortError') showToast(t('Could not share this store link.'));
    }
  }
  function toggle(setter, list, id) { setter(list.includes(id) ? list.filter((item) => item !== id) : [...list, id]); }
  function applyPriceRange() {
    const min = priceDraft.min.trim();
    const max = priceDraft.max.trim();
    if (!isValidPriceRange(min, max)) {
      setPriceError(t('Enter whole-number prices, with the minimum no higher than the maximum.'));
      return false;
    }
    setPriceError('');
    setMinPrice(min);
    setMaxPrice(max);
    return true;
  }
  function contactVendor(product) { closeProduct(); showToast(`${product.store}: ${t('Contact details will be available when vendor accounts are connected.')}`); }

  return <div className="app-shell">
    <Sidebar active={feed} setActive={(next) => { setFeed(next); if (next === 'Explore') setCategory('All goods'); }} onVendor={() => setVendorOpen(true)} savedCount={saved.length} />
    <main className="main-area">
      <Header query={query} setQuery={setQuery} onVendor={() => setVendorOpen(true)} onInstall={installPrompt ? installApp : null} searchInputRef={searchInputRef} />
      <div className="content-wrap">
        {!isOnline && <div className="offline-banner" role="status"><CircleHelp size={17}/><span>{t('You’re offline. The app shell may be available, but catalogue data needs a connection.')}</span><button onClick={() => setNetworkAttempt((attempt) => attempt + 1)}>{t('Retry')}</button></div>}
        {updateAvailable && <div className="app-update-banner" role="status"><span>{t('A new version is ready. Reload to update the app.')}</span><button type="button" onClick={applyAppUpdate}>{t('Reload to update')}</button></div>}
        {sharedProductStatus === 'error' && <div className="shared-link-error" role="alert"><span>{t('This shared product link is unavailable.')}</span><button onClick={() => setProductLinkAttempt((attempt) => attempt + 1)}>{t('Try again')}</button><button onClick={closeProduct}>{t('Back to catalogue')}</button></div>}
        <div className="welcome-row"><div><div className="section-kicker"><span className="live-dot"/> {t('MADE CLOSE TO HOME')}</div><h1>{t('Good finds,')} <em>{t('closer.')}</em></h1><p className="welcome-sub">{t('Meet the makers, shops, and small businesses around you.')}</p></div><div className="edition-label"><span>{t('YOUR LOCAL EDIT')}</span><b>Yaoundé <span>·</span> Cameroon</b></div></div>
        <section className="hero-card"><img className="hero-image" src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1500&q=85" alt="A selection of thoughtfully made clothing and accessories"/><div className="hero-overlay"/><div className="hero-content"><span className="hero-pill"><Sparkles size={13}/> {t('DEMO PREVIEW · SAMPLE LISTINGS')}</span><h2>{t('Good things are')}<br/><i>{t('made nearby.')}</i></h2><p>{t('Discover products with a story, from the people')}<br className="desktop-only"/> {t('and places that make our neighbourhood.')}</p><button onClick={() => { setCategory('Handmade'); document.querySelector('.product-section')?.scrollIntoView({ behavior: 'smooth' }); }}>{t('Explore handmade')} <ArrowRight size={16}/></button></div><div className="hero-index"><span>01</span><i/>{t('A LITTLE CLOSER')}</div><div className="hero-dots"><b/><i/><i/></div></section>
        <section className="category-section"><div className="section-heading"><div><p className="section-kicker">{t('FOLLOW YOUR CURIOSITY')}</p><h2>{t('Explore categories')}</h2></div><button className="text-button" onClick={() => setCategory('All goods')}>{t('View all')} <ArrowRight size={15}/></button></div><div className="category-row">{apiCategories.map((name) => { const Icon = categories.find((item) => item.name === name)?.icon ?? '•'; return <button key={name} onClick={() => setCategory(name)} className={`category-chip ${category === name ? 'active' : ''}`} aria-pressed={category === name}><span className="category-icon">{typeof Icon === 'string' ? Icon : <Icon size={18}/>}</span><span>{t(name)}</span></button>; })}</div></section>
        {query.trim() && <StoreSearchResults stores={stores} meta={storeMeta} status={storeSearchStatus} onPage={setStorePage} onOpen={(store) => openStore(store.slug)} onRetry={() => setNetworkAttempt((attempt) => attempt + 1)} />}
        <section className="product-section">
          <div className="section-heading product-heading"><div><p className="section-kicker">{t('A FEW GOOD THINGS')}</p><h2>{feed === 'Saved' ? t('Your saved finds') : feed === 'Following' ? t('From your follows') : query ? t('Search results') : t('Picked for your corner')} <span className="result-count">{(feed === 'For you' ? (productMeta?.total ?? visibleProducts.length) : visibleProducts.length).toString().padStart(2,'0')}</span></h2></div><div className="filter-actions"><div className="filter-wrap"><button className="filter-btn" onClick={() => { setPriceDraft({ min: minPrice, max: maxPrice }); setFilterOpen(!filterOpen); }} aria-expanded={filterOpen} aria-controls="filter-options"><SlidersHorizontal size={16}/> <span>{t('Filters')}</span></button>{filterOpen && <div className="filter-menu" id="filter-options" onKeyDown={(event) => { if (event.key === 'Escape') { setFilterOpen(false); event.currentTarget.closest('.filter-wrap')?.querySelector('.filter-btn')?.focus(); } }}><strong>{t('Price range · FCFA')}</strong><label>{t('Minimum')}<input inputMode="numeric" type="number" min="0" value={priceDraft.min} onChange={(event) => { setPriceDraft({ ...priceDraft, min: event.target.value }); setPriceError(''); }} placeholder={t('No minimum')} /></label><label>{t('Maximum')}<input inputMode="numeric" type="number" min="0" value={priceDraft.max} onChange={(event) => { setPriceDraft({ ...priceDraft, max: event.target.value }); setPriceError(''); }} placeholder={t('No maximum')} /></label><label>{t('Availability')}<select value={availability} onChange={(event) => setAvailability(event.target.value)}><option value="">{t('Any availability')}</option><option value="in_stock">{t('Available')}</option><option value="out_of_stock">{t('Unavailable')}</option><option value="pre_order">{t('Pre-order')}</option><option value="discontinued">{t('Discontinued')}</option></select></label>{priceError && <p className="filter-error" role="alert">{priceError}</p>}<div className="filter-menu-actions"><button onClick={(event) => { setPriceDraft({ min: '', max: '' }); setMinPrice(''); setMaxPrice(''); setAvailability(''); setAttributeKey(''); setAttributeValue(''); setPriceError(''); setFilterOpen(false); event.currentTarget.closest('.filter-wrap')?.querySelector('.filter-btn')?.focus(); }}>{t('Clear')}</button><button className="apply-filter" onClick={(event) => { if (applyPriceRange()) { setFilterOpen(false); event.currentTarget.closest('.filter-wrap')?.querySelector('.filter-btn')?.focus(); } }}>{t('Apply filters')}</button></div></div>}</div><div className="sort-wrap"><button className="sort-btn" onClick={() => setSortOpen(!sortOpen)} aria-expanded={sortOpen} aria-controls="sort-options"><ArrowDownUp size={15}/><span>{t(sort)}</span><ChevronDown size={14}/></button>{sortOpen && <div className="sort-menu" id="sort-options" role="group" aria-label={t('Sort products')} onKeyDown={(event) => { if (event.key === 'Escape') { setSortOpen(false); event.currentTarget.closest('.sort-wrap')?.querySelector('.sort-btn')?.focus(); } }}>{['Recommended','Price: low to high','Top rated'].map(option=><button type="button" aria-pressed={sort===option} key={option} onClick={(event)=>{setSort(option);setSortOpen(false);event.currentTarget.closest('.sort-wrap')?.querySelector('.sort-btn')?.focus();}}>{t(option)}{sort===option&&<Check size={14}/>}</button>)}</div>}</div></div></div>
          <p className="demo-interaction-note">{t('Preview only: likes and saved finds are not connected to an account and won’t persist.')}</p>
          {filterableAttributes.length > 0 && <div className="attribute-filter"><label htmlFor="category-attribute-key">{t('Filter by')}</label><select id="category-attribute-key" value={attributeKey} onChange={(event) => { setAttributeKey(event.target.value); setAttributeValue(''); }}><option value="">{t('Any attribute')}</option>{filterableAttributes.map(([key]) => <option key={key} value={key}>{t(attributeLabelMessages[key])}</option>)}</select>{attributeKey && (attributeSchema.properties[attributeKey].type === 'boolean' ? <><label className="visually-hidden" htmlFor="category-attribute-value">{t('Value')}</label><select id="category-attribute-value" value={attributeValue} onChange={(event) => setAttributeValue(event.target.value)}><option value="">{t('Any value')}</option><option value="true">{t('Yes')}</option><option value="false">{t('No')}</option></select></> : <><label className="visually-hidden" htmlFor="category-attribute-value">{t('Value')}</label><input id="category-attribute-value" type={attributeSchema.properties[attributeKey].type === 'integer' ? 'number' : 'text'} min={attributeSchema.properties[attributeKey].minimum} step={attributeSchema.properties[attributeKey].type === 'integer' ? '1' : undefined} maxLength={100} value={attributeValue} onChange={(event) => { if (!event.target.value.includes(':')) setAttributeValue(event.target.value); }} placeholder={t('Value')} /></>)}</div>}
          {apiState === 'loading' ? <div className="empty-state" role="status" aria-live="polite"><div className="loading-mark"/><h3>{t('Finding good things…')}</h3><p>{t('Loading the local catalogue.')}</p></div> : apiState === 'error' ? <div className="empty-state" role="alert"><div className="empty-icon"><CircleHelp size={23}/></div><h3>{t('Catalogue request needs attention')}</h3><p>{getApiErrorMessage(language, apiErrorCode)}</p><button onClick={() => setNetworkAttempt((attempt) => attempt + 1)}>{t('Try again')} <ArrowRight size={15}/></button></div> : visibleProducts.length ? <><div className="product-grid">{visibleProducts.map((product) => <ProductCard key={product.id} product={product} liked={liked.includes(product.id)} saved={saved.includes(product.id)} onLike={() => toggle(setLiked, liked, product.id)} onSave={() => { toggle(setSaved, saved, product.id); showToast(saved.includes(product.id) ? t('Removed from your saved finds.') : t('Saved for later.')); }} onOpen={() => openProduct(product)} />)}</div><PaginationControls meta={productMeta} onPage={setProductPage} /></> : <div className="empty-state" role="status"><div className="empty-icon"><Search size={23}/></div><h3>{t('No finds just yet')}</h3><p>{t('Try another search or explore a different category.')}</p><button onClick={() => {setQuery('');setCategory('All goods');setFeed('For you');setMinPrice('');setMaxPrice('');setAvailability('');setProductPage(1);setPriceDraft({ min: '', max: '' });setPriceError('');}}>{t('Show all goods')} <ArrowRight size={15}/></button></div>}
        </section>
        <section className="community-banner"><div className="community-mark"><Leaf size={19}/></div><div><span className="section-kicker">{t('A MORE LOCAL WAY TO DISCOVER')}</span><h3>{t('Every good find starts somewhere.')}</h3><p>{t('Get to know the people and small businesses behind the things you love.')}</p></div><button onClick={() => setVendorOpen(true)}>{t('Meet the makers')} <ArrowRight size={16}/></button><span className="banner-leaf leaf-one">✳</span><span className="banner-leaf leaf-two">✳</span></section>
        <footer className="mobile-footer"><span>© 2026 Simbiz Vitrigo</span><span>{t('Made for local discovery')}</span></footer>
      </div>
      <nav className="mobile-nav"><button className={feed === 'For you' ? 'active' : ''} onClick={() => setFeed('For you')}><Home size={20}/><span>{t('Home')}</span></button><button className={feed === 'Explore' ? 'active' : ''} onClick={() => setFeed('Explore')}><Compass size={20}/><span>{t('Explore')}</span></button><button className="add-nav" onClick={() => setVendorOpen(true)}><Plus size={21}/></button><button className={feed === 'Saved' ? 'active' : ''} onClick={() => setFeed('Saved')}><Bookmark size={20}/><span>{t('Saved')}</span></button><button onClick={() => setVendorOpen(true)}><div className="nav-avatar">A</div><span>{t('Profile')}</span></button></nav>
    </main>
    <ProductModal product={selectedProduct} onClose={closeProduct} onContact={contactVendor} onShare={shareProduct} onStore={(product) => { closeProduct(); openStore(product.store_slug || product.store.toLowerCase().replaceAll(' ', '-')); }} modalRef={productModalRef}/>
    {selectedStoreSlug && <StoreModal
      storeSlug={selectedStoreSlug}
      onClose={closeStore}
      onProduct={(product) => { closeStore(); openProduct(product); }}
      onShare={shareStore}
    />}
    {vendorOpen && <VendorModal onClose={() => setVendorOpen(false)}/>}
    {toast && <div className="toast" role="status" aria-live="polite"><Check size={16}/>{toast}</div>}
  </div>;
}

createRoot(document.getElementById('root')).render(<React.StrictMode><LanguageProvider><App /></LanguageProvider></React.StrictMode>);
