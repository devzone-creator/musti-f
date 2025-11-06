import { OrderData } from '../types/order';

// API base is expected to include the /api prefix (server uses /api/*)
const API_BASE_URL = (import.meta.env.VITE_API_URL as string) || 'http://localhost:5000/api';

type ApiResponse<T = any> = {
  success?: boolean;
  data?: T;
  error?: string;
  message?: string;
} & Record<string, any>;

class ApiClient {
  private baseURL: string;

  constructor(baseURL: string) {
    this.baseURL = baseURL.replace(/\/+$/g, ''); // remove trailing slash
  }

  private async request<T = any>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.baseURL}${endpoint}`.replace(/([^:])\/\/+/, '$1/');

    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      credentials: 'include',
      ...options,
    };

    try {
      const res = await fetch(url, config);
      const text = await res.text();
      const body: ApiResponse = text ? JSON.parse(text) : {};

      if (!res.ok) {
        const errMsg = body?.error || body?.message || `HTTP error ${res.status}`;
        throw new Error(errMsg);
      }

      // If server uses { success, data, ... } convention, return data or the full body
      if (typeof body === 'object' && 'success' in body) {
        if (body.success === false) {
          throw new Error(body.error || body.message || 'Request failed');
        }
        // Prefer returning `data` when present, otherwise the entire body
        return (body.data ?? body) as unknown as T;
      }

      // Fallback – return parsed body
      return body as unknown as T;
    } catch (err) {
      console.error('[api] request error', { endpoint, error: err });
      throw err;
    }
  }

  // Auth
  async login(email: string, password: string) {
    return this.request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
  }

  async register(userData: { email: string; password: string; name: string }) {
    return this.request('/auth/register', { method: 'POST', body: JSON.stringify(userData) });
  }

  async logout() {
    return this.request('/auth/logout', { method: 'POST' });
  }

  async getCurrentUser() {
    return this.request('/auth/me');
  }

  // Products
  async getProducts(params?: { page?: number; limit?: number; category?: string }) {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.append('page', String(params.page));
    if (params?.limit) searchParams.append('limit', String(params.limit));
    if (params?.category) searchParams.append('category', params.category);
    const q = searchParams.toString();
    return this.request(`/products${q ? `?${q}` : ''}`);
  }

  async getProduct(id: string) {
    return this.request(`/products/${id}`);
  }

  // Cart
  async getCart() {
    return this.request('/cart');
  }

  async addToCart(productId: string, quantity: number, variationId?: string) {
    return this.request('/cart/add', { method: 'POST', body: JSON.stringify({ productId, quantity, variationId }) });
  }

  async updateCartItem(itemId: string, quantity: number) {
    return this.request(`/cart/update/${itemId}`, { method: 'PUT', body: JSON.stringify({ quantity }) });
  }

  async removeFromCart(itemId: string) {
    return this.request(`/cart/remove/${itemId}`, { method: 'DELETE' });
  }

  async clearCart() {
    return this.request('/cart/clear', { method: 'DELETE' });
  }

  // Orders
  async getOrders() {
    return this.request('/orders');
  }

  async getOrder(id: string) {
    return this.request(`/orders/${id}`);
  }

  async createOrder(orderData: OrderData) {
    return this.request('/orders', { method: 'POST', body: JSON.stringify(orderData) });
  }
}

export const apiClient = new ApiClient(API_BASE_URL);
export default apiClient;