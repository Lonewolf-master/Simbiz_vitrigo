export const categoryListView = (categories) => ({ data: categories });

export const productListView = ({ result, page, limit }) => ({
  data: result.data,
  meta: {
    total: result.total,
    page,
    limit,
    total_pages: Math.ceil(result.total / limit),
    has_next: page < Math.ceil(result.total / limit),
    source: 'postgresql',
  },
});

export const productDetailView = (product) => ({ data: product });

export const storeDetailView = (store) => ({ data: store });

export const errorView = (code, message, requestId) => ({
  error: { code, message, ...(requestId ? { request_id: requestId } : {}) },
});
