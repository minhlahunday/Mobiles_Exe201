
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  TouchableOpacity,
  SafeAreaView,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { parentApiService, Child } from '../../services/ParentApiService';

const ParentChildProfileScreen = () => {
  const [children, setChildren] = useState<Child[]>([]);
  const [selectedChild, setSelectedChild] = useState<Child | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadChildren = async () => {
    try {
      setLoading(true);
      const data = await parentApiService.getChildren();
      setChildren(data);
      if (data.length > 0) {
        setSelectedChild(data[0]);
      }
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Có lỗi xảy ra');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadChildren();
    setRefreshing(false);
  };

  useEffect(() => {
    loadChildren();
  }, []);

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN');
  };

  const calculateAge = (birthDate: string): number => {
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  };

  // Mock additional data
  const additionalInfo = {
    class: 'Lớp Mẫu Giáo A',
    teacher: 'Cô Nguyễn Thị Lan',
    startDate: '01/09/2023',
    allergies: ['Đậu phộng', 'Sữa bò'],
    medicalNotes: 'Không có vấn đề sức khỏe đặc biệt',
    emergencyContacts: [
      { name: 'Nguyễn Văn Bình (Bố)', phone: '0901 234 567', relationship: 'Bố' },
      { name: 'Trần Thị Hoa (Mẹ)', phone: '0902 345 678', relationship: 'Mẹ' },
    ],
    achievements: [
      { title: 'Học sinh giỏi tháng 10', date: '31/10/2023', type: 'academic' },
      { title: 'Bé ngoan nhất tuần', date: '15/10/2023', type: 'behavior' },
      { title: 'Giải nhất cuộc thi vẽ', date: '20/09/2023', type: 'creativity' },
    ],
  };

  if (loading && !refreshing) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={styles.loadingText}>Đang tải thông tin...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centerContainer}>
        <Ionicons name="alert-circle" size={64} color="#ef4444" />
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={loadChildren}>
          <Text style={styles.retryButtonText}>Thử lại</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!selectedChild) {
    return (
      <View style={styles.centerContainer}>
        <Ionicons name="person-outline" size={64} color="#6b7280" />
        <Text style={styles.emptyStateTitle}>Chưa có thông tin con</Text>
        <Text style={styles.emptyStateText}>Vui lòng liên hệ nhà trường</Text>
      </View>
    );
  }

  const childProfile = {
    name: selectedChild.full_name,
    age: calculateAge(selectedChild.date_of_birth),
    birthDate: formatDate(selectedChild.date_of_birth),
    class: additionalInfo.class,
    teacher: additionalInfo.teacher,
    startDate: additionalInfo.startDate,
    allergies: additionalInfo.allergies,
    medicalNotes: additionalInfo.medicalNotes,
    emergencyContacts: additionalInfo.emergencyContacts,
    achievements: additionalInfo.achievements,
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>👶 Hồ sơ con em</Text>
          <Text style={styles.headerSubtitle}>Thông tin chi tiết và theo dõi phát triển</Text>
        </View>

        {/* Child Selector */}
        {children.length > 1 && (
          <View style={styles.selectorContainer}>
            <Text style={styles.selectorTitle}>Chọn con để xem thông tin</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {children.map((child) => (
                <TouchableOpacity
                  key={child.id}
                  style={[
                    styles.childSelectorCard,
                    selectedChild?.id === child.id && styles.childSelectorCardActive,
                  ]}
                  onPress={() => setSelectedChild(child)}
                >
                  <View style={styles.childSelectorAvatar}>
                    <Ionicons name="person" size={24} color="#7c3aed" />
                  </View>
                  <Text style={styles.childSelectorName}>{child.full_name}</Text>
                  <Text style={styles.childSelectorAge}>
                    {calculateAge(child.date_of_birth)} tuổi
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              <Ionicons name="person" size={48} color="#fff" />
            </View>
            <TouchableOpacity style={styles.cameraButton}>
              <Ionicons name="camera" size={16} color="#6b7280" />
            </TouchableOpacity>
          </View>

          <Text style={styles.childName}>{childProfile.name}</Text>
          <Text style={styles.childClass}>{childProfile.class}</Text>

          <View style={styles.infoGrid}>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Tuổi:</Text>
              <Text style={styles.infoValue}>{childProfile.age} tuổi</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Ngày sinh:</Text>
              <Text style={styles.infoValue}>{childProfile.birthDate}</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Giáo viên:</Text>
              <Text style={styles.infoValue}>{childProfile.teacher}</Text>
            </View>
          </View>
        </View>

        {/* Emergency Contacts */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📞 Liên hệ khẩn cấp</Text>
          {childProfile.emergencyContacts.map((contact, index) => (
            <View key={index} style={styles.contactCard}>
              <View style={styles.contactInfo}>
                <Text style={styles.contactName}>{contact.name}</Text>
                <View style={styles.relationshipBadge}>
                  <Text style={styles.relationshipText}>{contact.relationship}</Text>
                </View>
              </View>
              <View style={styles.contactPhone}>
                <Ionicons name="call-outline" size={16} color="#6b7280" />
                <Text style={styles.contactPhoneText}>{contact.phone}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Medical Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🏥 Thông tin y tế</Text>
          <View style={styles.medicalCard}>
            <Text style={styles.medicalLabel}>Dị ứng</Text>
            <View style={styles.allergyContainer}>
              {childProfile.allergies.map((allergy, index) => (
                <View key={index} style={styles.allergyBadge}>
                  <Text style={styles.allergyText}>{allergy}</Text>
                </View>
              ))}
            </View>
            <Text style={styles.medicalLabel}>Ghi chú y tế</Text>
            <Text style={styles.medicalNotes}>{childProfile.medicalNotes}</Text>
          </View>
        </View>

        {/* Achievements */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🏆 Thành tích và khen thưởng</Text>
          {childProfile.achievements.map((achievement, index) => (
            <View key={index} style={styles.achievementCard}>
              <View
                style={[
                  styles.achievementIcon,
                  achievement.type === 'academic' && styles.achievementIconBlue,
                  achievement.type === 'behavior' && styles.achievementIconGreen,
                  achievement.type === 'creativity' && styles.achievementIconPurple,
                ]}
              >
                <Ionicons
                  name={
                    achievement.type === 'academic'
                      ? 'school'
                      : achievement.type === 'behavior'
                      ? 'heart'
                      : 'color-palette'
                  }
                  size={24}
                  color="#fff"
                />
              </View>
              <View style={styles.achievementInfo}>
                <Text style={styles.achievementTitle}>{achievement.title}</Text>
                <View style={styles.achievementDate}>
                  <Ionicons name="calendar-outline" size={14} color="#6b7280" />
                  <Text style={styles.achievementDateText}>{achievement.date}</Text>
                </View>
              </View>
            </View>
          ))}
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
    padding: 24,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    backgroundColor: '#7c3aed',
    padding: 24,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.9)',
  },
  selectorContainer: {
    padding: 16,
    backgroundColor: '#fff',
    marginTop: 16,
    marginHorizontal: 16,
    borderRadius: 16,
  },
  selectorTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
  },
  childSelectorCard: {
    padding: 16,
    marginRight: 12,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#e5e7eb',
    alignItems: 'center',
    minWidth: 120,
  },
  childSelectorCardActive: {
    borderColor: '#7c3aed',
    backgroundColor: '#f5f3ff',
  },
  childSelectorAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#ede9fe',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  childSelectorName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    textAlign: 'center',
  },
  childSelectorAge: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
  },
  profileCard: {
    backgroundColor: '#fff',
    margin: 16,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: '#7c3aed',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cameraButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  childName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
  },
  childClass: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 16,
  },
  infoGrid: {
    width: '100%',
  },
  infoItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    marginBottom: 8,
  },
  infoLabel: {
    fontSize: 14,
    color: '#6b7280',
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  section: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 12,
  },
  contactCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  contactInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  contactName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  relationshipBadge: {
    backgroundColor: '#dbeafe',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  relationshipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1e40af',
  },
  contactPhone: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  contactPhoneText: {
    fontSize: 14,
    color: '#6b7280',
    marginLeft: 4,
  },
  medicalCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  medicalLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  allergyContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
  },
  allergyBadge: {
    backgroundColor: '#fee2e2',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    marginRight: 8,
    marginBottom: 8,
  },
  allergyText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#991b1b',
  },
  medicalNotes: {
    fontSize: 14,
    color: '#6b7280',
    lineHeight: 20,
  },
  achievementCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  achievementIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  achievementIconBlue: {
    backgroundColor: '#2563eb',
  },
  achievementIconGreen: {
    backgroundColor: '#10b981',
  },
  achievementIconPurple: {
    backgroundColor: '#7c3aed',
  },
  achievementInfo: {
    flex: 1,
  },
  achievementTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  achievementDate: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  achievementDateText: {
    fontSize: 12,
    color: '#6b7280',
    marginLeft: 4,
  },
  loadingText: {
    fontSize: 16,
    color: '#6b7280',
    marginTop: 16,
  },
  errorText: {
    fontSize: 16,
    color: '#ef4444',
    marginTop: 16,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: '#2563eb',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 16,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  emptyStateTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginTop: 16,
  },
  emptyStateText: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 8,
  },
});

export default ParentChildProfileScreen;
