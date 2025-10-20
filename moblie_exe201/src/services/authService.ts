
import AsyncStorage from '@react-native-async-storage/async-storage';

interface User {
  id: number;
  email: string;
  role: string;
  full_name?: string;
}

interface LoginResponse {
  access_token: string;
  token_type: string;
  user: User;
}

class AuthService {
  private API_URL = 'http://127.0.0.1:8000';

  async login(email: string, password: string): Promise<LoginResponse | null> {
    try {
  const response = await fetch(`${this.API_URL}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });
      if (!response.ok) {
        throw new Error('Login failed');
      }

      const data = await response.json();
      
      // Store token and user info
      await AsyncStorage.setItem('smart-child-token', data.access_token);
      await AsyncStorage.setItem('smart-child-user', JSON.stringify(data.user));

      return data;
    } catch (error) {
      console.error('Login error:', error);
      return null;
    }
  }

  async logout() {
    await AsyncStorage.removeItem('smart-child-token');
    await AsyncStorage.removeItem('smart-child-user');
  }

  async getToken(): Promise<string | null> {
    return await AsyncStorage.getItem('smart-child-token');
  }

  async getUser(): Promise<User | null> {
    const userStr = await AsyncStorage.getItem('smart-child-user');
    return userStr && userStr !== 'undefined' ? JSON.parse(userStr) : null;
  }

  async isAuthenticated(): Promise<boolean> {
    const token = await this.getToken();
    return !!token;
  }
}

export const authService = new AuthService();
