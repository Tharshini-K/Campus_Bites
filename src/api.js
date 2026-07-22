// API Service for Frontend
// This file handles all API calls to your backend

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

class APIService {
  constructor() {
    this.token = localStorage.getItem('token');
  }

  // Set token after login
  setToken(token) {
    this.token = token;
    localStorage.setItem('token', token);
  }

  // Remove token on logout
  clearToken() {
    this.token = null;
    localStorage.removeItem('token');
  }

  // Helper method for API requests
  async request(endpoint, options = {}) {
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    // Add Authorization header if token exists
    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || `API Error: ${response.status}`);
    }

    return await response.json();
  }

  // ==================== AUTH ENDPOINTS ====================

  async register(email, username, password, full_name, phone) {
    return this.request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        email,
        username,
        password,
        full_name,
        phone,
      }),
    });
  }

  async login(email, password) {
    const data = await this.request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    this.setToken(data.token);
    return data;
  }

  async logout() {
    this.clearToken();
  }

  // ==================== USER ENDPOINTS ====================

  async getUserProfile(userId) {
    return this.request(`/api/users/${userId}`);
  }

  async updateUserProfile(userId, data) {
    return this.request(`/api/users/${userId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  // ==================== MENU ENDPOINTS ====================

  async getMenu() {
    // backward-compatible: if called without args, return first page
    return this.request('/api/menu');
  }

  // Accepts filters: { q, category, min_price, max_price, sort, page, limit }
  async getMenuWithFilters(filters = {}) {
    const params = new URLSearchParams();
    const keys = ['q', 'category', 'min_price', 'max_price', 'sort', 'page', 'limit'];
    keys.forEach((k) => {
      if (filters[k] !== undefined && filters[k] !== null && filters[k] !== '') {
        params.append(k, filters[k]);
      }
    });

    const query = params.toString() ? `?${params.toString()}` : '';
    return this.request(`/api/menu${query}`);
  }

  async createMenuItem(name, description, price, category, image_url) {
    return this.request('/api/menu', {
      method: 'POST',
      body: JSON.stringify({
        name,
        description,
        price,
        category,
        image_url,
      }),
    });
  }

  async updateMenuItem(menuId, data) {
    return this.request(`/api/menu/${menuId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteMenuItem(menuId) {
    return this.request(`/api/menu/${menuId}`, {
      method: 'DELETE',
    });
  }

  // ==================== CART API ====================
  async getCart() {
    return this.request('/api/cart');
  }

  async addCartItem(menu_item_id, quantity = 1) {
    return this.request('/api/cart/items', {
      method: 'POST',
      body: JSON.stringify({ menu_item_id, quantity }),
    });
  }

  async updateCartItem(itemId, quantity) {
    return this.request(`/api/cart/items/${itemId}`, {
      method: 'PUT',
      body: JSON.stringify({ quantity }),
    });
  }

  async removeCartItem(itemId) {
    return this.request(`/api/cart/items/${itemId}`, {
      method: 'DELETE',
    });
  }

  async clearCart() {
    return this.request('/api/cart', {
      method: 'DELETE',
    });
  }

  async checkoutCart(delivery_address, notes) {
    return this.request('/api/cart/checkout', {
      method: 'POST',
      body: JSON.stringify({ delivery_address, notes }),
    });
  }

  // ==================== PAYMENTS ====================
  // Creates a Stripe payment intent for an existing order
  async createPaymentIntent(orderId, currency = 'usd') {
    return this.request('/api/payments/create-payment-intent', {
      method: 'POST',
      body: JSON.stringify({ orderId, currency }),
    });
  }

  // ==================== ORDER ENDPOINTS ====================

  async createOrder(items, total_price, delivery_address, notes) {
    return this.request('/api/orders', {
      method: 'POST',
      body: JSON.stringify({
        items,
        total_price,
        delivery_address,
        notes,
      }),
    });
  }

  async getOrders() {
    return this.request('/api/orders');
  }

  // ==================== ADMIN ENDPOINTS ====================

  async getAllUsers() {
    return this.request('/api/admin/users');
  }

  async createAdmin(user_id, department, permissions) {
    return this.request('/api/admin/create-admin', {
      method: 'POST',
      body: JSON.stringify({
        user_id,
        department,
        permissions,
      }),
    });
  }

  async deleteUser(userId) {
    return this.request(`/api/admin/users/${userId}`, {
      method: 'DELETE',
    });
  }

  // ==================== HEALTH CHECK ====================

  async checkHealth() {
    return this.request('/health');
  }
}

// Export singleton instance
export default new APIService();
