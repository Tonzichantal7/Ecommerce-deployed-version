// API Configuration for Frontend
const API_BASE_URL = 'http://localhost:8080/api';

export const apiConfig = {
  baseURL: API_BASE_URL,
  endpoints: {
    // Auth endpoints
    login: '/auth/login',
    register: '/auth/register',
    logout: '/auth/logout',
    forgotPassword: '/auth/forgot-password',
    resetPassword: '/auth/reset-password',
    changePassword: '/auth/change-password',
    
    // User endpoints
    profile: '/auth/profile',
    users: '/users',
    
    // Product endpoints
    products: '/products',
    productById: (id: string) => `/products/${id}`,
    
    // Category endpoints
    categories: '/categories',
    categoryById: (id: string) => `/categories/${id}`,
    
    // Cart endpoints
    cart: '/cart',
    addToCart: '/cart/add',
    updateCart: '/cart/update',
    removeFromCart: '/cart/remove',
    
    // Order endpoints
    orders: '/orders',
    orderById: (id: string) => `/orders/${id}`,
    
    // Review endpoints
    reviews: '/reviews',
    productReviews: (productId: string) => `/reviews/product/${productId}`,
    
    // Stats endpoints
    stats: '/stats',
    
    // Health check
    health: '/health'
  }
};

// HTTP Client with error handling
export const apiClient = {
  async request(endpoint: string, options: RequestInit = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      credentials: 'include',
      ...options,
    };

    // Add auth token if available
    const token = localStorage.getItem('token') || sessionStorage.getItem('token');
    if (token) {
      config.headers = {
        ...config.headers,
        'Authorization': `Bearer ${token}`,
      };
    }

    try {
      const response = await fetch(url, config);
      
      // Handle different response types
      const contentType = response.headers.get('content-type');
      let data;
      
      if (contentType && contentType.includes('application/json')) {
        data = await response.json();
      } else {
        data = await response.text();
      }
      
      if (!response.ok) {
        // Handle authentication errors
        if (response.status === 401) {
          localStorage.removeItem('token');
          sessionStorage.removeItem('token');
          window.location.href = '/login';
        }
        
        const errorMessage = data?.error || data?.message || `HTTP error! status: ${response.status}`;
        throw new Error(errorMessage);
      }
      
      return data;
    } catch (error: any) {
      console.error('API request failed:', {
        url,
        method: config.method || 'GET',
        error: error.message
      });
      throw error;
    }
  },

  get(endpoint: string) {
    return this.request(endpoint, { method: 'GET' });
  },

  post(endpoint: string, data: any) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  put(endpoint: string, data: any) {
    return this.request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  patch(endpoint: string, data: any) {
    return this.request(endpoint, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },

  delete(endpoint: string) {
    return this.request(endpoint, { method: 'DELETE' });
  },

  // File upload helper
  uploadFile(endpoint: string, formData: FormData) {
    return this.request(endpoint, {
      method: 'POST',
      body: formData,
      headers: {}, // Let browser set Content-Type for FormData
    });
  },
};

export default apiClient;