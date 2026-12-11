import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  ArrowDownUp, ArrowRight, BadgeCheck, Bookmark, Check, ChevronDown,
  CircleHelp, Compass, Grid2X2, Heart, Home, Leaf, MapPin,
  MessageCircle, Plus, Search, ShieldCheck, SlidersHorizontal,
  Sparkles, Store, X
} from 'lucide-react';
import './styles.css';

const categories = [
  { name: 'All goods', icon: Grid2X2 },
  { name: 'Electronics', icon: '📱' },
  { name: 'Fashion', icon: '🧵' },
  { name: 'Home & living', icon: '🪴' },
  { name: 'Food & pantry', icon: '🥭' },
  { name: 'Beauty', icon: '✨' },
  { name: 'Handmade', icon: '🧺' },
];

const formatPrice = (amount) => new Intl.NumberFormat('fr-CM').format(amount);


function Brand() {
  return <div className="brand-lockup"><div className="brand-mark"><Leaf size={20} strokeWidth={2.4} /></div><div><strong>simbiz<span>.</span></strong><small>vitrigo</small></div></div>;
}

function Sidebar({ active, setActive, onVendor, savedCount }) {
  return <aside className="sidebar">
    <Brand />
    <button className={`side-link ${active === 'For you' ? 'selected' : ''}`} onClick={() => setActive('For you')}><Home size={19} /> For you</button>
    <button className={`side-link ${active === 'Following' ? 'selected' : ''}`} onClick={() => setActive('Following')}><Heart size={19} /> Following</button>
    <button className={`side-link ${active === 'Explore' ? 'selected' : ''}`} onClick={() => setActive('Explore')}><Compass size={19} /> Explore</button>
    <button className={`side-link ${active === 'Saved' ? 'selected' : ''}`} onClick={() => setActive('Saved')}><Bookmark size={19} /> Saved <span className="side-count">{savedCount}</span></button>
    <div className="side-divider" />
    <p className="side-eyebrow">YOUR NEIGHBOURHOOD</p>
    <button className="location-side"><MapPin size={17} /><span><b>Yaoundé, CM</b><small>Change location</small></span><ChevronDown size={15} /></button>
    <div className="vendor-promo"><div className="promo-icon"><Store size={20} /></div><b>Your products deserve<br/>to be discovered.</b><p>Set up a storefront and meet your next customer.</p><button onClick={onVendor}>Become a vendor <ArrowRight size={15} /></button></div>
    <div className="side-footer"><span>About</span><span>Community rules</span><span>Help centre</span><small>© 2026 Simbiz Vitrigo</small></div>
  </aside>;
}

function Header({ query, setQuery, onVendor }) {
  return <header className="topbar">
    <div className="mobile-brand"><Brand /></div>
    <div className="search-box"><Search size={18} /><input aria-label="Search products and stores" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search products, stores, or a little inspiration..." />{query && <button className="search-clear" aria-label="Clear search" onClick={() => setQuery('')}><X size={15}/></button>}<kbd>⌘ K</kbd></div>
    <div className="header-actions"><button className="location-mobile"><MapPin size={16}/><span>Yaoundé</span><ChevronDown size={14}/></button><button className="help-button" aria-label="Help"><CircleHelp size={19}/></button><button className="sign-in" onClick={onVendor}>Sign in</button><button className="avatar-button" onClick={onVendor}>A</button></div>
  </header>;
}

function ProductCard({ product, liked, saved, onLike, onSave, onOpen }) {
  return <article className="product-card">
    <button className="product-image-button" onClick={onOpen} aria-label={`View ${product.name}`}>
      <img src={product.image} alt={product.name} loading="lazy" />
      <span className="product-tag">{product.tag}</span>
    </button>
    <button className={`save-btn ${saved ? 'active' : ''}`} onClick={(e) => { e.stopPropagation(); onSave(); }} aria-label={saved ? 'Remove from saved' : 'Save product'} aria-pressed={saved}><Bookmark size={17} fill={saved ? 'currentColor' : 'none'} /></button>
    <div className="product-info">
      <div className="product-vendor"><span className="vendor-dot">{product.store[0]}</span><span>{product.store}</span><BadgeCheck size={14} className="verified-icon" /></div>
      <button className="product-title" onClick={onOpen}>{product.name}</button>
      <div className="product-meta"><span className="product-price">{formatPrice(product.price)} <small>FCFA</small></span><span className="product-rating">★ {product.rating} <small>({product.reviews})</small></span></div>
      <div className="product-location"><MapPin size={13}/>{product.distance}, {product.city}</div>
      <button className={`like-line ${liked ? 'liked' : ''}`} onClick={onLike} aria-pressed={liked}><Heart size={15} fill={liked ? 'currentColor' : 'none'} />{liked ? 'Liked' : 'Like this find'}</button>
    </div>
  </article>;
}

function ProductModal({ product, onClose, onContact, modalRef }) {
  if (!product) return null;
  return <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
    <section ref={modalRef} className="product-modal" role="dialog" aria-modal="true" aria-label={product.name} tabIndex={-1}>
      <button className="modal-close" onClick={onClose} aria-label="Close"><X size={20}/></button>
      <div className="modal-photo"><img src={product.image} alt={product.name}/><span className="product-tag">{product.tag}</span></div>
      <div className="modal-copy"><div className="product-vendor"><span className="vendor-dot">{product.store[0]}</span><span>{product.store}</span><BadgeCheck size={14} className="verified-icon" /></div><h2>{product.name}</h2><div className="modal-price">{formatPrice(product.price)} <span>FCFA</span></div><div className="modal-rating">★ {product.rating} <span>· {product.reviews} reviews</span></div><p className="modal-description">A lovely find from a local vendor. Reach out to the seller for details about this item, current availability, and how to arrange a purchase.</p><div className="vendor-detail"><div className="seller-avatar">{product.seller.split(' ').map(x=>x[0]).join('')}</div><div><b>{product.seller}</b><small><MapPin size={12}/> {product.distance}, {product.city}</small></div><span className="seller-note">Local vendor</span></div><button className="contact-button" onClick={() => onContact(product)}><MessageCircle size={17}/> Contact vendor <ArrowRight size={16}/></button><p className="transaction-note"><ShieldCheck size={15}/> You and the vendor arrange any transaction directly. Simbiz doesn’t process product payments or manage delivery.</p></div>
    </section>
  </div>;
}

function VendorModal({ onClose }) {
  return <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}><section className="small-modal" role="dialog" aria-modal="true" aria-label="Vendor access"><button className="modal-close" onClick={onClose} aria-label="Close"><X size={20}/></button><div className="modal-symbol"><Store size={24}/></div><p className="section-kicker">SELL WITH SIMBIZ</p><h2>Bring your good things<br/>to the neighbourhood.</h2><p className="small-modal-desc">Vendor onboarding is part of the next build milestone. This preview uses sample listings and isn’t connected to accounts yet.</p><div className="notice-box"><Sparkles size={17}/><span>Join the pilot waitlist and we’ll let you know when vendor setup opens.</span></div><label className="email-label" htmlFor="vendor-email">Email address</label><div className="email-row"><input id="vendor-email" type="email" placeholder="you@example.com"/><button onClick={onClose}>Notify me <ArrowRight size={15}/></button></div><small className="demo-footnote">Demo only — your email won’t be sent or stored.</small></section></div>;
}

function App() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All goods');
  const [feed, setFeed] = useState('For you');
  const [products, setProducts] = useState([]);
  const [apiCategories, setApiCategories] = useState(categories.map(({ name }) => name));
  const [apiState, setApiState] = useState('loading');
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [networkAttempt, setNetworkAttempt] = useState(0);
  const productModalRef = useRef(null);
  const lastFocusedElementRef = useRef(null);
  const [liked, setLiked] = useState(['2', '4']);
  const [saved, setSaved] = useState(['1', '3', '6']);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [vendorOpen, setVendorOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [sortOpen, setSortOpen] = useState(false);
  const [sort, setSort] = useState('Recommended');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [priceDraft, setPriceDraft] = useState({ min: '', max: '' });
  const [filterOpen, setFilterOpen] = useState(false);
  const [priceError, setPriceError] = useState('');

  useEffect(() => {
    fetch('/api/categories')
      .then((response) => { if (!response.ok) throw new Error('Category request failed'); return response.json(); })
      .then(({ data }) => setApiCategories(data))
      .catch(() => setApiCategories(['All goods', ...new Set(products.map(({ category: itemCategory }) => itemCategory))]));
  }, []);

  useEffect(() => {
    const updateOnline = () => { setIsOnline(navigator.onLine); if (navigator.onLine) setNetworkAttempt((attempt) => attempt + 1); };
    window.addEventListener('online', updateOnline);
    window.addEventListener('offline', updateOnline);
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
    return () => { window.removeEventListener('online', updateOnline); window.removeEventListener('offline', updateOnline); };
  }, []);

  useEffect(() => {
    if (!selectedProduct) return undefined;
    lastFocusedElementRef.current = document.activeElement;
    const focusable = () => productModalRef.current?.querySelectorAll('button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])') ?? [];
    const firstFocusable = focusable()[0];
    firstFocusable?.focus();
    const onKeyDown = (event) => {
      if (event.key === 'Escape') { event.preventDefault(); setSelectedProduct(null); }
      if (event.key === 'Tab') {
        const items = [...focusable()];
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      lastFocusedElementRef.current?.focus?.();
    };
  }, [selectedProduct]);

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      const params = new URLSearchParams();
      if (query.trim()) params.set('q', query.trim());
      if (category !== 'All goods') params.set('category', category);
      if (minPrice !== '') params.set('minPrice', minPrice);
      if (maxPrice !== '') params.set('maxPrice', maxPrice);
      setApiState('loading');
      fetch(`/api/products?${params.toString()}`, { signal: controller.signal })
        .then((response) => {
          if (!response.ok) throw new Error('Catalogue request failed');
          return response.json();
        })
        .then(({ data }) => { setProducts(data); setApiState('ready'); })
        .catch((error) => { if (error.name !== 'AbortError') setApiState('error'); });
    }, 220);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [query, category, minPrice, maxPrice, networkAttempt]);

  const visibleProducts = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    let results = products.filter((p) => {
      const inCategory = category === 'All goods' || p.category === category;
      const inQuery = !normalized || `${p.name} ${p.store} ${p.category} ${p.city} ${p.distance}`.toLowerCase().includes(normalized);
      const inFeed = feed !== 'Following' || ['1', '3', '5', '7'].includes(p.id);
      const inSaved = feed !== 'Saved' || saved.includes(p.id);
      const inMinPrice = minPrice === '' || p.price >= Number(minPrice);
      const inMaxPrice = maxPrice === '' || p.price <= Number(maxPrice);
      return inCategory && inQuery && inFeed && inSaved && inMinPrice && inMaxPrice;
    });
    if (sort === 'Price: low to high') results = [...results].sort((a,b) => a.price - b.price);
    if (sort === 'Top rated') results = [...results].sort((a,b) => b.rating - a.rating);
    return results;
  }, [products, category, query, feed, saved, sort, minPrice, maxPrice]);

  function showToast(message) { setToast(message); window.clearTimeout(showToast.timer); showToast.timer = window.setTimeout(() => setToast(''), 3000); }
  function toggle(setter, list, id) { setter(list.includes(id) ? list.filter((item) => item !== id) : [...list, id]); }
  function applyPriceRange() {
    const min = priceDraft.min.trim();
    const max = priceDraft.max.trim();
    if ((min && (!/^\\d+$/.test(min) || Number(min) < 0)) || (max && (!/^\\d+$/.test(max) || Number(max) < 0)) || (min && max && Number(min) > Number(max))) {
      setPriceError('Enter whole-number prices, with the minimum no higher than the maximum.');
      return false;
    }
    setPriceError('');
    setMinPrice(min);
    setMaxPrice(max);
    return true;
  }
  function contactVendor(product) { setSelectedProduct(null); showToast(`Contact details for ${product.store} will be available when vendor accounts are connected.`); }

  return <div className="app-shell">
    <Sidebar active={feed} setActive={(next) => { setFeed(next); if (next === 'Explore') setCategory('All goods'); }} onVendor={() => setVendorOpen(true)} savedCount={saved.length} />
    <main className="main-area">
      <Header query={query} setQuery={setQuery} onVendor={() => setVendorOpen(true)} />
      <div className="content-wrap">
        {!isOnline && <div className="offline-banner" role="status"><CircleHelp size={17}/><span>You’re offline. The app shell may be available, but catalogue data needs a connection.</span><button onClick={() => setNetworkAttempt((attempt) => attempt + 1)}>Retry</button></div>}
        <div className="welcome-row"><div><div className="section-kicker"><span className="live-dot"/> MADE CLOSE TO HOME</div><h1>Good finds, <em>closer.</em></h1><p className="welcome-sub">Meet the makers, shops, and small businesses around you.</p></div><div className="edition-label"><span>YOUR LOCAL EDIT</span><b>Yaoundé <span>·</span> Cameroon</b></div></div>
        <section className="hero-card"><img className="hero-image" src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1500&q=85" alt="A selection of thoughtfully made clothing and accessories"/><div className="hero-overlay"/><div className="hero-content"><span className="hero-pill"><Sparkles size={13}/> DEMO PREVIEW · SAMPLE LISTINGS</span><h2>Good things are<br/><i>made nearby.</i></h2><p>Discover products with a story, from the people<br className="desktop-only"/> and places that make our neighbourhood.</p><button onClick={() => { setCategory('Handmade'); document.querySelector('.product-section')?.scrollIntoView({ behavior: 'smooth' }); }}>Explore handmade <ArrowRight size={16}/></button></div><div className="hero-index"><span>01</span><i/>A LITTLE CLOSER</div><div className="hero-dots"><b/><i/><i/></div></section>
        <section className="category-section"><div className="section-heading"><div><p className="section-kicker">FOLLOW YOUR CURIOSITY</p><h2>Explore categories</h2></div><button className="text-button" onClick={() => setCategory('All goods')}>View all <ArrowRight size={15}/></button></div><div className="category-row">{apiCategories.map((name) => { const Icon = categories.find((item) => item.name === name)?.icon ?? '•'; return <button key={name} onClick={() => setCategory(name)} className={`category-chip ${category === name ? 'active' : ''}`} aria-pressed={category === name}><span className="category-icon">{typeof Icon === 'string' ? Icon : <Icon size={18}/>}</span><span>{name}</span></button>; })}</div></section>
        <section className="product-section">
          <div className="section-heading product-heading"><div><p className="section-kicker">A FEW GOOD THINGS</p><h2>{feed === 'Saved' ? 'Your saved finds' : feed === 'Following' ? 'From your follows' : query ? 'Search results' : 'Picked for your corner'} <span className="result-count">{visibleProducts.length.toString().padStart(2,'0')}</span></h2></div><div className="filter-actions"><div className="filter-wrap"><button className="filter-btn" onClick={() => { setPriceDraft({ min: minPrice, max: maxPrice }); setFilterOpen(!filterOpen); }} aria-expanded={filterOpen}><SlidersHorizontal size={16}/> <span>Price</span></button>{filterOpen && <div className="filter-menu"><strong>Price range · FCFA</strong><label>Minimum<input inputMode="numeric" type="number" min="0" value={priceDraft.min} onChange={(event) => { setPriceDraft({ ...priceDraft, min: event.target.value }); setPriceError(''); }} placeholder="No minimum" /></label><label>Maximum<input inputMode="numeric" type="number" min="0" value={priceDraft.max} onChange={(event) => { setPriceDraft({ ...priceDraft, max: event.target.value }); setPriceError(''); }} placeholder="No maximum" /></label>{priceError && <p className="filter-error" role="alert">{priceError}</p>}<div className="filter-menu-actions"><button onClick={() => { setPriceDraft({ min: '', max: '' }); setMinPrice(''); setMaxPrice(''); setPriceError(''); setFilterOpen(false); }}>Clear</button><button className="apply-filter" onClick={() => { if (applyPriceRange()) setFilterOpen(false); }}>Apply price</button></div></div>}</div><div className="sort-wrap"><button className="sort-btn" onClick={() => setSortOpen(!sortOpen)} aria-expanded={sortOpen} aria-haspopup="menu"><ArrowDownUp size={15}/><span>{sort}</span><ChevronDown size={14}/></button>{sortOpen && <div className="sort-menu" role="menu" aria-label="Sort products">{['Recommended','Price: low to high','Top rated'].map(option=><button role="menuitemradio" aria-checked={sort===option} key={option} onClick={()=>{setSort(option);setSortOpen(false);}}>{option}{sort===option&&<Check size={14}/>}</button>)}</div>}</div></div></div>
          <p className="demo-interaction-note">Preview only: likes and saved finds are not connected to an account and won’t persist.</p>
          {apiState === 'loading' ? <div className="empty-state"><div className="loading-mark"/><h3>Finding good things…</h3><p>Loading the local catalogue.</p></div> : apiState === 'error' ? <div className="empty-state"><div className="empty-icon"><CircleHelp size={23}/></div><h3>Catalogue is taking a breather</h3><p>We couldn’t reach the API. Check that the backend is running and try again.</p><button onClick={() => setNetworkAttempt((attempt) => attempt + 1)}>Try again <ArrowRight size={15}/></button></div> : visibleProducts.length ? <div className="product-grid">{visibleProducts.map((product) => <ProductCard key={product.id} product={product} liked={liked.includes(product.id)} saved={saved.includes(product.id)} onLike={() => toggle(setLiked, liked, product.id)} onSave={() => { toggle(setSaved, saved, product.id); showToast(saved.includes(product.id) ? 'Removed from your saved finds.' : 'Saved for later.'); }} onOpen={() => setSelectedProduct(product)} />)}</div> : <div className="empty-state"><div className="empty-icon"><Search size={23}/></div><h3>No finds just yet</h3><p>Try another search or explore a different category.</p><button onClick={() => {setQuery('');setCategory('All goods');setFeed('For you');setMinPrice('');setMaxPrice('');setPriceDraft({ min: '', max: '' });setPriceError('');}}>Show all goods <ArrowRight size={15}/></button></div>}
        </section>
        <section className="community-banner"><div className="community-mark"><Leaf size={19}/></div><div><span className="section-kicker">A MORE LOCAL WAY TO DISCOVER</span><h3>Every good find starts somewhere.</h3><p>Get to know the people and small businesses behind the things you love.</p></div><button onClick={() => setVendorOpen(true)}>Meet the makers <ArrowRight size={16}/></button><span className="banner-leaf leaf-one">✳</span><span className="banner-leaf leaf-two">✳</span></section>
        <footer className="mobile-footer"><span>© 2026 Simbiz Vitrigo</span><span>Made for local discovery</span></footer>
      </div>
      <nav className="mobile-nav"><button className={feed === 'For you' ? 'active' : ''} onClick={() => setFeed('For you')}><Home size={20}/><span>Home</span></button><button className={feed === 'Explore' ? 'active' : ''} onClick={() => setFeed('Explore')}><Compass size={20}/><span>Explore</span></button><button className="add-nav" onClick={() => setVendorOpen(true)}><Plus size={21}/></button><button className={feed === 'Saved' ? 'active' : ''} onClick={() => setFeed('Saved')}><Bookmark size={20}/><span>Saved</span></button><button onClick={() => setVendorOpen(true)}><div className="nav-avatar">A</div><span>Profile</span></button></nav>
    </main>
    <ProductModal product={selectedProduct} onClose={() => setSelectedProduct(null)} onContact={contactVendor} modalRef={productModalRef}/>
    {vendorOpen && <VendorModal onClose={() => setVendorOpen(false)}/>}
    {toast && <div className="toast"><Check size={16}/>{toast}</div>}
  </div>;
}

createRoot(document.getElementById('root')).render(<React.StrictMode><App /></React.StrictMode>);
