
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
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { parentApiService, DashboardData } from '../../services/ParentApiService';

const ParentDashboardScreen = ({ navigation }: any) => {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      const data = await parentApiService.getDashboard();
      setDashboardData(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Có lỗi xảy ra');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadDashboard();
    setRefreshing(false);
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  if (loading && !refreshing) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={styles.loadingText}>Đang tải dữ liệu...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centerContainer}>
        <Ionicons name="alert-circle" size={64} color="#ef4444" />
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={loadDashboard}>
          <Text style={styles.retryButtonText}>Thử lại</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const firstChild = dashboardData?.children[0];
  const childData = firstChild
    ? {
        name: firstChild.full_name,
        age: new Date().getFullYear() - new Date(firstChild.date_of_birth).getFullYear(),
        class: 'Lớp học',
      }
    : null;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Chào mừng trở lại! 👋</Text>
          <Text style={styles.headerSubtitle}>
            Theo dõi tình hình của {childData?.name || 'con bạn'} hôm nay
          </Text>
        </View>

        {/* Child Status Card */}
        {childData && (
          <View style={styles.childCard}>
            <View style={styles.childCardHeader}>
              <View style={styles.childInfo}>
                <View style={styles.avatar}>
                  <Ionicons name="person" size={32} color="#fff" />
                </View>
                <View style={styles.childDetails}>
                  <Text style={styles.childName}>{childData.name}</Text>
                  <Text style={styles.childClass}>
                    {childData.class} • {childData.age} tuổi
                  </Text>
                </View>
              </View>
              <View style={styles.statusBadge}>
                <View style={styles.statusDot} />
                <Text style={styles.statusText}>Đang hoạt động</Text>
              </View>
            </View>

            <View style={styles.childCardBody}>
              <View style={styles.infoBox}>
                <Ionicons name="location" size={20} color="#2563eb" />
                <View style={styles.infoTextContainer}>
                  <Text style={styles.infoLabel}>Vị trí hiện tại</Text>
                  <Text style={styles.infoValue}>Phòng học</Text>
                </View>
              </View>
              <View style={styles.infoBox}>
                <Ionicons name="pulse" size={20} color="#7c3aed" />
                <View style={styles.infoTextContainer}>
                  <Text style={styles.infoLabel}>Hoạt động</Text>
                  <Text style={styles.infoValue}>Đang chơi</Text>
                </View>
              </View>
            </View>
          </View>
        )}

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <View style={[styles.statCard, styles.statCardBlue]}>
            <Ionicons name="alert-circle" size={32} color="#2563eb" />
            <Text style={styles.statValue}>{dashboardData?.recent_alerts_count || 0}</Text>
            <Text style={styles.statLabel}>Cảnh báo</Text>
          </View>
          <View style={[styles.statCard, styles.statCardGreen]}>
            <Ionicons name="shield-checkmark" size={32} color="#10b981" />
            <Text style={styles.statValue}>
              {dashboardData?.recent_alerts.filter((a) => a.acknowledged).length || 0}
            </Text>
            <Text style={styles.statLabel}>Đã xử lý</Text>
          </View>
          <View style={[styles.statCard, styles.statCardPurple]}>
            <Ionicons name="time" size={32} color="#7c3aed" />
            <Text style={styles.statValue}>6h 30m</Text>
            <Text style={styles.statLabel}>Hoạt động</Text>
          </View>
          <View style={[styles.statCard, styles.statCardOrange]}>
            <Ionicons name="trending-up" size={32} color="#f59e0b" />
            <Text style={styles.statValue}>85</Text>
            <Text style={styles.statLabel}>Điểm hành vi</Text>
          </View>
        </View>

        {/* Recent Alerts */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Cảnh báo gần đây</Text>
          {dashboardData?.recent_alerts && dashboardData.recent_alerts.length > 0 ? (
            dashboardData.recent_alerts.slice(0, 3).map((alert) => (
              <View key={alert.id} style={styles.alertCard}>
                <View style={styles.alertHeader}>
                  <Text style={styles.alertType}>{alert.alert_type}</Text>
                  <View
                    style={[
                      styles.severityBadge,
                      alert.severity >= 3 ? styles.severityHigh : styles.severityMedium,
                    ]}
                  >
                    <Text style={styles.severityText}>
                      {alert.severity >= 3 ? 'Cao' : 'Trung bình'}
                    </Text>
                  </View>
                </View>
                <Text style={styles.alertDescription}>Cảnh báo từ hệ thống AI</Text>
                <Text style={styles.alertTime}>
                  {new Date(alert.created_at).toLocaleString('vi-VN')}
                </Text>
              </View>
            ))
          ) : (
            <View style={styles.emptyState}>
              <Ionicons name="checkmark-circle" size={48} color="#10b981" />
              <Text style={styles.emptyStateText}>Không có cảnh báo nào</Text>
            </View>
          )}
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Thao tác nhanh</Text>
          <View style={styles.quickActionsGrid}>
            <TouchableOpacity
              style={styles.quickActionButton}
              onPress={() => navigation.navigate('LiveView')}
            >
              <Ionicons name="videocam" size={32} color="#2563eb" />
              <Text style={styles.quickActionText}>Xem trực tiếp</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.quickActionButton}
              onPress={() => navigation.navigate('Alerts')}
            >
              <Ionicons name="notifications" size={32} color="#f59e0b" />
              <Text style={styles.quickActionText}>Cảnh báo</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.quickActionButton}
              onPress={() => navigation.navigate('Reports')}
            >
              <Ionicons name="stats-chart" size={32} color="#10b981" />
              <Text style={styles.quickActionText}>Báo cáo</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.quickActionButton}
              onPress={() => navigation.navigate('Profile')}
            >
              <Ionicons name="person" size={32} color="#7c3aed" />
              <Text style={styles.quickActionText}>Hồ sơ</Text>
            </TouchableOpacity>
          </View>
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
    backgroundColor: '#2563eb',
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
  childCard: {
    backgroundColor: '#fff',
    margin: 16,
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  childCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  childInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#2563eb',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  childDetails: {
    justifyContent: 'center',
  },
  childName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
  },
  childClass: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 4,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#d1fae5',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#10b981',
    marginRight: 6,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#059669',
  },
  childCardBody: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    backgroundColor: '#f9fafb',
    padding: 12,
    borderRadius: 12,
    marginHorizontal: 4,
  },
  infoTextContainer: {
    marginLeft: 8,
  },
  infoLabel: {
    fontSize: 12,
    color: '#6b7280',
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    marginTop: 2,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 8,
  },
  statCard: {
    width: '48%',
    margin: '1%',
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
  },
  statCardBlue: {
    backgroundColor: '#dbeafe',
  },
  statCardGreen: {
    backgroundColor: '#d1fae5',
  },
  statCardPurple: {
    backgroundColor: '#ede9fe',
  },
  statCardOrange: {
    backgroundColor: '#fef3c7',
  },
  statValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#111827',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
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
  alertCard: {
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
  alertHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  alertType: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  severityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  severityHigh: {
    backgroundColor: '#fee2e2',
  },
  severityMedium: {
    backgroundColor: '#fef3c7',
  },
  severityText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#111827',
  },
  alertDescription: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 8,
  },
  alertTime: {
    fontSize: 12,
    color: '#9ca3af',
  },
  emptyState: {
    alignItems: 'center',
    padding: 32,
  },
  emptyStateText: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 8,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  quickActionButton: {
    width: '48%',
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  quickActionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    marginTop: 8,
    textAlign: 'center',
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
});

export default ParentDashboardScreen;
