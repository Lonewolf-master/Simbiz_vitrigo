import express from 'express';

const app = express();
const port = Number(process.env.PORT || 4000);

app.disable('x-powered-by');
app.use(express.json({ limit: '32kb' }));

// Starter catalogue for the discovery UI. Replace with persistent storage as the
// domain model and data-retention decisions are approved.
const products = [
  { id: '1', name: 'Handwoven raffia market tote', category: 'Handmade', price: 12500, currency: 'XAF', store: 'Mboa Woven', city: 'Yaoundé', distance: 'Mfoundi', rating: 4.9, reviews: 18, tag: 'Made nearby', image: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=900&q=85', seller: 'Aline N.' },
  { id: '2', name: 'Everyday wireless headphones', category: 'Electronics', price: 38000, currency: 'XAF', store: 'Tech Corner CM', city: 'Yaoundé', distance: 'Bastos', rating: 4.8, reviews: 26, tag: 'Popular find', image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=85', seller: 'Kevin M.' },
  { id: '3', name: 'Hand-finished wooden coffee table', category: 'Home & living', price: 85000, currency: 'XAF', store: 'Atelier Nkol', city: 'Yaoundé', distance: 'Nkolbisson', rating: 5, reviews: 9, tag: 'Small batch', image: 'https://images.unsplash.com/photo-1533090481720-856c6e3c1fdc?auto=format&fit=crop&w=900&q=85', seller: 'Jean P.' },
  { id: '4', name: 'Classic leather sandals', category: 'Fashion', price: 18000, currency: 'XAF', store: 'Kmer Steps', city: 'Douala', distance: 'Akwa', rating: 4.7, reviews: 34, tag: 'Vendor favourite', image: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=900&q=85', seller: 'Mireille T.' },
  { id: '5', name: 'Fresh market basket', category: 'Food & pantry', price: 9500, currency: 'XAF', store: 'Le Panier Vert', city: 'Yaoundé', distance: 'Odza', rating: 4.9, reviews: 12, tag: 'Fresh today', image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&q=85', seller: 'Sarah E.' },
  { id: '6', name: 'Soft cotton everyday shirt', category: 'Fashion', price: 15000, currency: 'XAF', store: 'Naya Studio', city: 'Bafoussam', distance: 'Centre-ville', rating: 4.8, reviews: 21, tag: 'New arrival', image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=85', seller: 'Naya K.' },
  { id: '7', name: 'Sculpted ceramic serving bowl', category: 'Home & living', price: 22000, currency: 'XAF', store: 'Terre & Feu', city: 'Yaoundé', distance: 'Mvan', rating: 4.9, reviews: 7, tag: 'Handmade', image: 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=900&q=85', seller: 'Esther F.' },
  { id: '8', name: 'Shea & moringa body butter', category: 'Beauty', price: 7500, currency: 'XAF', store: 'Nourish Botanics', city: 'Douala', distance: 'Bonapriso', rating: 4.8, reviews: 16, tag: 'Locally made', image: 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=900&q=85', seller: 'Diane L.' },
];

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'simbiz-api', mode: 'sample-data' });
});

app.get('/api/categories', (_req, res) => {
  res.json({ data: ['All goods', ...new Set(products.map(({ category }) => category))] });
});

app.get('/api/products', (req, res) => {
  const { q = '', category = '' } = req.query;
  const query = String(q).trim().toLocaleLowerCase();
  const normalizedCategory = String(category).trim().toLocaleLowerCase();
  const data = products.filter((product) => {
    const matchesCategory = !normalizedCategory || normalizedCategory === 'all goods' || product.category.toLocaleLowerCase() === normalizedCategory;
    const searchable = `${product.name} ${product.category} ${product.store} ${product.city} ${product.distance}`.toLocaleLowerCase();
    return matchesCategory && (!query || searchable.includes(query));
  });
  res.json({ data, meta: { total: data.length, source: 'sample-data' } });
});

app.get('/api/products/:id', (req, res) => {
  const product = products.find(({ id }) => id === req.params.id);
  if (!product) return res.status(404).json({ error: { code: 'PRODUCT_NOT_FOUND', message: 'Product not found.' } });
  return res.json({ data: product });
});

app.use('/api', (_req, res) => {
  res.status(404).json({ error: { code: 'NOT_FOUND', message: 'API route not found.' } });
});

app.listen(port, '0.0.0.0', () => {
  console.log(`Simbiz API listening on 0.0.0.0:${port}`);
});
