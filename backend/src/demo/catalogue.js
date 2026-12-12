// Synthetic, non-production demo fixtures. Image URLs are external sample references;
// they are not uploaded to Cloudinary by the database seed.
export const demoProducts = [
  { id: '1', name: 'Handwoven raffia market tote', category: 'Handmade', price: 12500, currency: 'XAF', availability: 'in_stock', store: 'Mboa Woven', city: 'Yaoundé', distance: 'Mfoundi', rating: 4.9, reviews: 18, tag: 'Made nearby', image: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=900&q=85', seller: 'Aline N.', attributes: { material: 'raffia', handmade: true } },
  { id: '2', name: 'Everyday wireless headphones', category: 'Electronics', price: 38000, currency: 'XAF', store: 'Tech Corner CM', city: 'Yaoundé', distance: 'Bastos', rating: 4.8, reviews: 26, tag: 'Popular find', image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=85', seller: 'Kevin M.', attributes: { brand: 'SoundCore', condition: 'new', warranty_months: 12 }, variants: [{ sku: 'HP-BLK', name: 'Black', attributes: { color: 'black' } }, { sku: 'HP-WHT', name: 'White', attributes: { color: 'white' } }] },
  { id: '3', name: 'Hand-finished wooden coffee table', category: 'Home & living', price: 85000, currency: 'XAF', store: 'Atelier Nkol', city: 'Yaoundé', distance: 'Nkolbisson', rating: 5, reviews: 9, tag: 'Small batch', image: 'https://images.unsplash.com/photo-1533090481720-856c6e3c1fdc?auto=format&fit=crop&w=900&q=85', seller: 'Jean P.', attributes: { material: 'wood', finish: 'hand-finished' } },
  { id: '4', name: 'Classic leather sandals', category: 'Fashion', price: 18000, currency: 'XAF', store: 'Kmer Steps', city: 'Douala', distance: 'Akwa', rating: 4.7, reviews: 34, tag: 'Vendor favourite', image: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=900&q=85', seller: 'Mireille T.', attributes: { size: '39', color: 'brown', material: 'leather' }, variants: [{ sku: 'SND-38', name: 'Size 38', attributes: { size: '38' } }, { sku: 'SND-39', name: 'Size 39', attributes: { size: '39' } }] },
  { id: '5', name: 'Fresh market basket', category: 'Food & pantry', price: 9500, currency: 'XAF', store: 'Le Panier Vert', city: 'Yaoundé', distance: 'Odza', rating: 4.9, reviews: 12, tag: 'Fresh today', image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&q=85', seller: 'Sarah E.', attributes: { unit: 'basket', origin: 'local market', freshness: 'today' } },
  { id: '6', name: 'Soft cotton everyday shirt', category: 'Fashion', price: 15000, currency: 'XAF', store: 'Naya Studio', city: 'Bafoussam', distance: 'Centre-ville', rating: 4.8, reviews: 21, tag: 'New arrival', image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=85', seller: 'Naya K.', attributes: { size: 'M', color: 'blue', material: 'cotton' } },
  { id: '7', name: 'Sculpted ceramic serving bowl', category: 'Home & living', price: 22000, currency: 'XAF', store: 'Terre & Feu', city: 'Yaoundé', distance: 'Mvan', rating: 4.9, reviews: 7, tag: 'Handmade', image: 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=900&q=85', seller: 'Esther F.', attributes: { material: 'ceramic', finish: 'handmade' } },
  { id: '8', name: 'Shea & moringa body butter', category: 'Beauty', price: 7500, currency: 'XAF', store: 'Nourish Botanics', city: 'Douala', distance: 'Bonapriso', rating: 4.8, reviews: 16, tag: 'Locally made', image: 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=900&q=85', seller: 'Diane L.', attributes: { ingredients: ['shea', 'moringa'], size_ml: 250 } },
];

export const categoryAttributeSchemas = {
  Electronics: { type: 'object', properties: { brand: { type: 'string', filterable: true }, condition: { type: 'string', filterable: true }, warranty_months: { type: 'integer', minimum: 0, filterable: true } } },
  Fashion: { type: 'object', properties: { size: { type: 'string', filterable: true }, color: { type: 'string', filterable: true }, material: { type: 'string', filterable: true } } },
  'Home & living': { type: 'object', properties: { material: { type: 'string', filterable: true }, finish: { type: 'string', filterable: true } } },
  'Food & pantry': { type: 'object', properties: { unit: { type: 'string', filterable: true }, origin: { type: 'string', filterable: true }, freshness: { type: 'string', filterable: true } } },
  Beauty: { type: 'object', properties: { ingredients: { type: 'array' }, size_ml: { type: 'integer', minimum: 0, filterable: true } } },
  Handmade: { type: 'object', properties: { material: { type: 'string', filterable: true }, handmade: { type: 'boolean', filterable: true } } },
};

export function slugify(value) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}
