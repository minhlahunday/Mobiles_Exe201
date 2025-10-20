
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
  Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { parentApiService, ParentProfile, ParentProfileUpdate } from '../../services/ParentApiService';

const ParentAccountSettingsScreen = ({ navigation }: any) => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);

  const [profile, setProfile] = useState<ParentProfile | null>(null);
  const [profileForm, setProfileForm] = useState<ParentProfileUpdate>({});
  const [passwordForm, setPasswordForm] = useState({
    current_password: '',
    new_password: '',
    confirm_password: '',
  });

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      setLoading(true);
      const data = await parentApiService.getProfile();
      setProfile(data);
      setProfileForm({
        full_name: data.full_name,
        phone: data.phone || '',
        address: data.address || '',
        emergency_contact: data.emergency_contact || '',
        relationship: data.relationship || '',
      });
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể tải thông tin tài khoản');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveAll = async () => {
    try {
      setSaving(true);

      // Validate
      if (passwordForm.new_password && passwordForm.new_password !== passwordForm.confirm_password) {
        Alert.alert('Lỗi', 'Mật khẩu xác nhận không khớp');
        return;
      }

      // Save profile
      if (profileForm.full_name) {
        await parentApiService.updateProfile(profileForm);
      }

      // Save password
      if (passwordForm.current_password && passwordForm.new_password) {
        await parentApiService.changePassword({
          current_password: passwordForm.current_password,
          new_password: passwordForm.new_password,
        });
        setPasswordForm({
          current_password: '',
          new_password: '',
          confirm_password: '',
        });
      }

      Alert.alert('Thành công', 'Đã lưu tất cả thay đổi');
      loadProfile();
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể lưu thay đổi');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={styles.loadingText}>Đang tải cài đặt...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>⚙️ Cài đặt tài khoản</Text>
            <Text style={styles.headerSubtitle}>Quản lý tùy chọn tài khoản</Text>
          </View>
        </View>

        {/* Profile Settings */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="person" size={24} color="#f59e0b" />
            <Text style={styles.sectionTitle}>Thông tin cá nhân</Text>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Họ và tên</Text>
            <TextInput
              style={styles.input}
              value={profileForm.full_name || ''}
              onChangeText={(text) => setProfileForm({ ...profileForm, full_name: text })}
              placeholder="Nhập họ và tên đầy đủ"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              style={[styles.input, styles.inputDisabled]}
              value={profile?.email || ''}
              editable={false}
              placeholder="Email không thể thay đổi"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Số điện thoại</Text>
            <TextInput
              style={styles.input}
              value={profileForm.phone || ''}
              onChangeText={(text) => setProfileForm({ ...profileForm, phone: text })}
              placeholder="Nhập số điện thoại"
              keyboardType="phone-pad"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Địa chỉ</Text>
            <TextInput
              style={styles.input}
              value={profileForm.address || ''}
              onChangeText={(text) => setProfileForm({ ...profileForm, address: text })}
              placeholder="Nhập địa chỉ"
              multiline
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Liên hệ khẩn cấp</Text>
            <TextInput
              style={styles.input}
              value={profileForm.emergency_contact || ''}
              onChangeText={(text) => setProfileForm({ ...profileForm, emergency_contact: text })}
              placeholder="Nhập số điện thoại khẩn cấp"
              keyboardType="phone-pad"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Quan hệ</Text>
            <TextInput
              style={styles.input}
              value={profileForm.relationship || ''}
              onChangeText={(text) => setProfileForm({ ...profileForm, relationship: text })}
              placeholder="Ví dụ: Bố, Mẹ, Ông, Bà"
            />
          </View>
        </View>

        {/* Security Settings */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="shield-checkmark" size={24} color="#2563eb" />
            <Text style={styles.sectionTitle}>Cài đặt bảo mật</Text>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Mật khẩu hiện tại</Text>
            <View style={styles.passwordContainer}>
              <TextInput
                style={styles.passwordInput}
                value={passwordForm.current_password}
                onChangeText={(text) =>
                  setPasswordForm({ ...passwordForm, current_password: text })
                }
                placeholder="Nhập mật khẩu hiện tại"
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity
                style={styles.eyeButton}
                onPress={() => setShowPassword(!showPassword)}
              >
                <Ionicons
                  name={showPassword ? 'eye-off' : 'eye'}
                  size={24}
                  color="#6b7280"
                />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Mật khẩu mới</Text>
            <TextInput
              style={styles.input}
              value={passwordForm.new_password}
              onChangeText={(text) => setPasswordForm({ ...passwordForm, new_password: text })}
              placeholder="Nhập mật khẩu mới"
              secureTextEntry={!showPassword}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Xác nhận mật khẩu</Text>
            <TextInput
              style={styles.input}
              value={passwordForm.confirm_password}
              onChangeText={(text) =>
                setPasswordForm({ ...passwordForm, confirm_password: text })
              }
              placeholder="Xác nhận mật khẩu mới"
              secureTextEntry={!showPassword}
            />
          </View>

          <View style={styles.switchRow}>
            <View style={styles.switchLabel}>
              <Ionicons name="lock-closed" size={20} color="#6b7280" />
              <Text style={styles.switchText}>Bật xác thực hai yếu tố</Text>
            </View>
            <Switch
              value={twoFactorEnabled}
              onValueChange={setTwoFactorEnabled}
              trackColor={{ false: '#d1d5db', true: '#93c5fd' }}
              thumbColor={twoFactorEnabled ? '#2563eb' : '#f3f4f6'}
            />
          </View>
        </View>

        {/* Notification Settings */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="notifications" size={24} color="#10b981" />
            <Text style={styles.sectionTitle}>Cài đặt thông báo</Text>
          </View>

          <View style={styles.switchRow}>
            <View style={styles.switchLabel}>
              <Ionicons name="alert-circle" size={20} color="#6b7280" />
              <Text style={styles.switchText}>Cảnh báo an toàn</Text>
            </View>
            <Switch
              value={true}
              trackColor={{ false: '#d1d5db', true: '#93c5fd' }}
              thumbColor="#2563eb"
            />
          </View>

          <View style={styles.switchRow}>
            <View style={styles.switchLabel}>
              <Ionicons name="stats-chart" size={20} color="#6b7280" />
              <Text style={styles.switchText}>Báo cáo hàng tuần</Text>
            </View>
            <Switch
              value={true}
              trackColor={{ false: '#d1d5db', true: '#93c5fd' }}
              thumbColor="#2563eb"
            />
          </View>

          <View style={styles.switchRow}>
            <View style={styles.switchLabel}>
              <Ionicons name="mail" size={20} color="#6b7280" />
              <Text style={styles.switchText}>Thông báo qua email</Text>
            </View>
            <Switch
              value={false}
              trackColor={{ false: '#d1d5db', true: '#93c5fd' }}
              thumbColor="#f3f4f6"
            />
          </View>
        </View>

        {/* Save Button */}
        <View style={styles.saveContainer}>
          <TouchableOpacity
            style={styles.saveButton}
            onPress={handleSaveAll}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Ionicons name="checkmark-circle" size={20} color="#fff" />
                <Text style={styles.saveButtonText}>Lưu tất cả thay đổi</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    backgroundColor: '#f59e0b',
    padding: 24,
    paddingTop: 16,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    marginRight: 12,
  },
  headerContent: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
  },
  section: {
    backgroundColor: '#fff',
    margin: 16,
    padding: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#f9fafb',
    borderWidth: 1,
    borderColor: '#fed7aa',
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    color: '#111827',
  },
  inputDisabled: {
    backgroundColor: '#f3f4f6',
    color: '#9ca3af',
  },
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
    borderWidth: 1,
    borderColor: '#fed7aa',
    borderRadius: 12,
  },
  passwordInput: {
    flex: 1,
    padding: 14,
    fontSize: 16,
    color: '#111827',
  },
  eyeButton: {
    padding: 14,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  switchLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  switchText: {
    fontSize: 16,
    color: '#374151',
  },
  saveContainer: {
    padding: 16,
  },
  saveButton: {
    backgroundColor: '#10b981',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  loadingText: {
    fontSize: 16,
    color: '#6b7280',
    marginTop: 16,
  },
});

export default ParentAccountSettingsScreen;
