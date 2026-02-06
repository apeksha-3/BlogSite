const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

interface ApiOptions extends RequestInit {
  token?: string;
}

class ApiClient {
  private baseURL: string;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
  }

  private async request<T>(
    endpoint: string,
    options: ApiOptions = {}
  ): Promise<T> {
    const { token, ...fetchOptions } = options;

    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...fetchOptions.headers,
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${this.baseURL}${endpoint}`, {
      ...fetchOptions,
      headers,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Something went wrong');
    }

    return data;
  }

  // Auth endpoints
  async signup(email: string, password: string, username: string) {
    return this.request('/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ email, password, username }),
    });
  }

  async login(email: string, password: string) {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  // Posts endpoints
  async getPosts(token?: string) {
    return this.request('/posts', { token });
  }

  async getPost(id: string, token?: string) {
    return this.request(`/posts/${id}`, { token });
  }

  async createPost(
    title: string,
    content: string,
    published: boolean,
    token: string
  ) {
    return this.request('/posts', {
      method: 'POST',
      body: JSON.stringify({ title, content, published }),
      token,
    });
  }

  async updatePost(
    id: string,
    data: { title?: string; content?: string; published?: boolean },
    token: string
  ) {
    return this.request(`/posts/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
      token,
    });
  }

  async deletePost(id: string, token: string) {
    return this.request(`/posts/${id}`, {
      method: 'DELETE',
      token,
    });
  }
}

export const api = new ApiClient(API_URL);
