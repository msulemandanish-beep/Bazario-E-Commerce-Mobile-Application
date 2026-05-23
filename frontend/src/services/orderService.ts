import api from './api';
import { ApiResponse, PaginatedResponse, Order, ShippingAddress } from '@/utils/types';

export interface CreateOrderPayload {
  items: { productId: string; quantity: number }[];
  shippingAddress: ShippingAddress;
  paymentMethod: 'cod' | 'card' | 'wallet';
}

// ─── Order Service ────────────────────────────────────────────────────────────
export const orderService = {
  createOrder: async (payload: CreateOrderPayload): Promise<ApiResponse<Order>> => {
    const { data } = await api.post('/orders', payload);
    return data;
  },

  getMyOrders: async (page = 1): Promise<PaginatedResponse<Order>> => {
    const { data } = await api.get(`/orders/my?page=${page}`);
    return data;
  },

  getOrder: async (id: string): Promise<ApiResponse<Order>> => {
    const { data } = await api.get(`/orders/${id}`);
    return data;
  },

  cancelOrder: async (id: string): Promise<ApiResponse<Order>> => {
    const { data } = await api.put(`/orders/${id}/cancel`);
    return data;
  },

  // Admin
  getAllOrders: async (page = 1, status?: string): Promise<PaginatedResponse<Order>> => {
    const url = status ? `/admin/orders?page=${page}&status=${status}` : `/admin/orders?page=${page}`;
    const { data } = await api.get(url);
    return data;
  },

  updateOrderStatus: async (id: string, status: string): Promise<ApiResponse<Order>> => {
    const { data } = await api.put(`/admin/orders/${id}/status`, { status });
    return data;
  },
};
