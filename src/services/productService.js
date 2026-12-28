import api from './api';

export const getProducts = async (params = {}) => {
  const { data } = await api.get('/products/', { params });
  return data;
};

export const getProductBySlug = async (slug) => {
  const { data } = await api.get(`/products/${slug}/`);
  return data;
};

export const getResolvedSizeChart = async (slug, signal) => {
  const { data } = await api.get(
    `/products/size-charts/resolved/${slug}/`,
    { signal },
  );
  return data;
};

export const getFeaturedProducts = async () => {
  const { data } = await api.get('/products/featured/');
  return data;
};
