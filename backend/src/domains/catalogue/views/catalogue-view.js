export const categoryListView = (categories) => ({ data: categories });

export const productListView = ({ result, page, limit }) => ({
  data: result.data,
  meta: {
    total: result.total,
    page,
    limit,
    source: 'postgresql',
  },
});

export const productDetailView = (product) => ({ data: product });

export const errorView = (code, message) => ({
  error: { code, message },
});
