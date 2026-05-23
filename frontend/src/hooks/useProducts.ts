import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { productService } from '@/services/productService';
import { QUERY_KEYS, APP } from '@/constants';
import { ProductFilters } from '@/utils/types';

// ─── Product Hooks ────────────────────────────────────────────────────────────
export const useProducts = (filters: Omit<ProductFilters, 'page'> = {}) => {
  return useInfiniteQuery({
    queryKey: [QUERY_KEYS.PRODUCTS, filters],
    queryFn: ({ pageParam = 1 }) =>
      productService.getProducts({ ...filters, page: pageParam as number, limit: APP.PAGINATION_LIMIT }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const { page, pages } = lastPage.pagination;
      return page < pages ? page + 1 : undefined;
    },
    staleTime: 5 * 60 * 1000, // 5 min
  });
};

export const useProduct = (id: string) => {
  return useQuery({
    queryKey: [QUERY_KEYS.PRODUCT, id],
    queryFn: () => productService.getProduct(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
  });
};

export const useFeaturedProducts = () => {
  return useQuery({
    queryKey: [QUERY_KEYS.PRODUCTS, 'featured'],
    queryFn: () => productService.getFeatured(),
    staleTime: 10 * 60 * 1000,
  });
};

export const useSearchProducts = (query: string) => {
  return useInfiniteQuery({
    queryKey: [QUERY_KEYS.PRODUCTS, 'search', query],
    queryFn: ({ pageParam = 1 }) => productService.searchProducts(query, pageParam as number),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const { page, pages } = lastPage.pagination;
      return page < pages ? page + 1 : undefined;
    },
    enabled: query.length > 1,
    staleTime: 2 * 60 * 1000,
  });
};
