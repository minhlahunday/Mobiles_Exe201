
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE_URL = 'http://127.0.0.1:8000';

export interface ParentProfile {
  id: number;
  email: string;
  full_name: string;
  phone?: string;
  address?: string;
  emergency_contact?: string;
  relationship?: string;
}

export interface ParentProfileUpdate {
  full_name?: string;
  phone?: string;
  address?: string;
  emergency_contact?: string;
  relationship?: string;
}

export interface PasswordChange {
  current_password: string;
  new_password: string;
}

export interface Child {
  id: number;
  full_name: string;
  date_of_birth: string;
  gender: string;
  parent_id: number;
}

export interface Alert {
  id: number;
  child_id: number;
  camera_id: number | null;
  danger_zone_id: number | null;
  alert_type: string;
  severity: number;
  acknowledged: boolean;
  created_at: string;
}

export interface DashboardData {
  children: Child[];
  recent_alerts: Alert[];
  recent_alerts_count: number;
}

class ParentApiService {
  private async getAuthHeaders(): Promise<HeadersInit> {
    const token = await AsyncStorage.getItem('smart-child-token');
    return {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    };
  }

  async getProfile(): Promise<ParentProfile> {
    const response = await fetch(`${API_BASE_URL}/api/parent/profile`, {
      headers: await this.getAuthHeaders(),
    });
    if (!response.ok) throw new Error('Failed to fetch profile');
    return response.json();
  }

  async updateProfile(data: ParentProfileUpdate): Promise<ParentProfile> {
    const response = await fetch(`${API_BASE_URL}/api/parent/profile`, {
      method: 'PUT',
      headers: await this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Failed to update profile');
    return response.json();
  }

  async changePassword(data: PasswordChange): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/api/parent/change-password`, {
      method: 'POST',
      headers: await this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Failed to change password');
  }

  async getDashboard(): Promise<DashboardData> {
    const response = await fetch(`${API_BASE_URL}/api/parent/dashboard`, {
      headers: await this.getAuthHeaders(),
    });
    if (!response.ok) throw new Error('Failed to fetch dashboard');
    return response.json();
  }

  async getChildren(): Promise<Child[]> {
    const response = await fetch(`${API_BASE_URL}/api/parent/children`, {
      headers: await this.getAuthHeaders(),
    });
    if (!response.ok) throw new Error('Failed to fetch children');
    return response.json();
  }

  async getAlerts(): Promise<Alert[]> {
    const response = await fetch(`${API_BASE_URL}/api/parent/alerts`, {
      headers: await this.getAuthHeaders(),
    });
    if (!response.ok) throw new Error('Failed to fetch alerts');
    return response.json();
  }

  async acknowledgeAlert(alertId: number): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/api/parent/alerts/${alertId}/acknowledge`, {
      method: 'POST',
      headers: await this.getAuthHeaders(),
    });
    if (!response.ok) throw new Error('Failed to acknowledge alert');
  }
}

export const parentApiService = new ParentApiService();
