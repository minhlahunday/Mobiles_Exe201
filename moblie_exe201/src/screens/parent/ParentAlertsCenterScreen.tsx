
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  TouchableOpacity,
  SafeAreaView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { parentApiService, Alert as AlertType } from '../../services/ParentApiService';

const ParentAlertsCenterScreen = () => {
  const [alerts, setAlerts] = useState<AlertType[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [acknowledging, setAcknowledging] = useState<number | null>(null);
  const [filterType, setFilterType] = useState('all');

  const loadAlerts = async () => {
    try {
      setLoading(true);
      const data = await parentApiService.getAlerts();
      setAlerts(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Có lỗi xảy ra');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadAlerts();
    setRefreshing(false);
  };

  const handleAcknowledgeAlert = async (alertId: number) => {
    try {
      setAcknowledging(alertId);
      await parentApiService.acknowledgeAlert(alertId);
      setAlerts((prev) =>
        prev.map((alert) =>
          alert.id === alertId ? { ...alert, acknowledged: true } : alert
        )
      );
      Alert.alert('Thành công', 'Đã xác nhận cảnh báo');
    } catch (err) {
      Alert.alert('Lỗi', 'Không thể xác nhận cảnh báo');
    } finally {
      setAcknowledging(null);
    }
  };

  useEffect(() => {
    loadAlerts();
  }, []);

  const getSeverityText = (severity: number): string => {
    if (severity >= 3) return 'Cao';
    if (severity >= 2) return 'Trung bình';
    return 'Thấp';
  };

  const getSeverityColor = (severity: number) => {
    if (severity >= 3) return '#fee2e2';
    if (severity >= 2) return '#fef3c7';
    return '#f3f4f6';
  };

  const getSeverityTextColor = (severity: number) => {
    if (severity >= 3) return '#991b1b';
    if (severity >= 2) return '#92400e';
    return '#374151';
  };

  const formatTime = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN');
  };

  const stats = {
    high: alerts.filter((alert) => alert.severity >= 3).length,
    medium: alerts.filter((alert) => alert.severity === 2).length,
    low: alerts.filter((alert) => alert.severity === 1).length,
    resolved: alerts.filter((alert) => alert.acknowledged).length,
  };

  const renderAlertItem = ({ item }: { item: AlertType }) => (
    <View style={styles.alertCard}>
      <View style={styles.alertHeader}>
        <View style={styles.alertTitleContainer}>
          <Ionicons
            name="alert-circle"
            size={20}
            color={item.severity >= 3 ? '#ef4444' : item.severity >= 2 ? '#f59e0b' : '#6b7280'}
          />
          <Text style={styles.alertTitle}>{item.alert_type}</Text>
        </View>
        <View
          style={[
            styles.severityBadge,
            { backgroundColor: getSeverityColor(item.severity) },
          ]}
        >
          <Text style={[styles.severityText, { color: getSeverityTextColor(item.severity) }]}>
            {getSeverityText(item.severity)}
          </Text>
        </View>
      </View>

      <Text style={styles.alertDescription}>Cảnh báo từ hệ thống AI giám sát</Text>

      <View style={styles.alertMeta}>
        <View style={styles.metaItem}>
          <Ionicons name="time-outline" size={16} color="#6b7280" />
          <Text style={styles.metaText}>
            {formatTime(item.created_at)} - {formatDate(item.created_at)}
          </Text>
        </View>
        <View style={styles.metaItem}>
          <Ionicons name="location-outline" size={16} color="#6b7280" />
          <Text style={styles.metaText}>Camera ID: {item.camera_id || 'N/A'}</Text>
        </View>
      </View>

      <View
        style={[
          styles.statusBadge,
          item.acknowledged ? styles.statusResolved : styles.statusPending,
        ]}
      >
        <Text
          style={[
            styles.statusText,
            item.acknowledged ? styles.statusResolvedText : styles.statusPendingText,
          ]}
        >
          {item.acknowledged ? 'Đã xử lý' : 'Chờ xử lý'}
        </Text>
      </View>

      {!item.acknowledged && (
        <TouchableOpacity
          style={styles.acknowledgeButton}
          onPress={() => handleAcknowledgeAlert(item.id)}
          disabled={acknowledging === item.id}
        >
          {acknowledging === item.id ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <>
              <Ionicons name="checkmark-circle" size={20} color="#fff" />
              <Text style={styles.acknowledgeButtonText}>Xác nhận đã xử lý</Text>
            </>
          )}
        </TouchableOpacity>
      )}
    </View>
  );

  if (loading && !refreshing) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={styles.loadingText}>Đang tải cảnh báo...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centerContainer}>
        <Ionicons name="alert-circle" size={64} color="#ef4444" />
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={loadAlerts}>
          <Text style={styles.retryButtonText}>Thử lại</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🚨 Trung tâm cảnh báo</Text>
        <Text style={styles.headerSubtitle}>Theo dõi và quản lý cảnh báo an toàn</Text>
      </View>

      {/* Stats Overview */}
      <View style={styles.statsContainer}>
        <View style={[styles.statBox, styles.statRed]}>
          <Text style={styles.statValue}>{stats.high}</Text>
          <Text style={styles.statLabel}>Mức độ cao</Text>
        </View>
        <View style={[styles.statBox, styles.statYellow]}>
          <Text style={styles.statValue}>{stats.medium}</Text>
          <Text style={styles.statLabel}>Trung bình</Text>
        </View>
        <View style={[styles.statBox, styles.statGray]}>
          <Text style={styles.statValue}>{stats.low}</Text>
          <Text style={styles.statLabel}>Thấp</Text>
        </View>
        <View style={[styles.statBox, styles.statGreen]}>
          <Text style={styles.statValue}>{stats.resolved}</Text>
          <Text style={styles.statLabel}>Đã xử lý</Text>
        </View>
      </View>

      {/* Alerts List */}
      {alerts.length > 0 ? (
        <FlatList
          data={alerts}
          renderItem={renderAlertItem}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContainer}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        />
      ) : (
        <View style={styles.emptyState}>
          <Ionicons name="checkmark-circle" size={64} color="#10b981" />
          <Text style={styles.emptyStateTitle}>Không có cảnh báo nào</Text>
          <Text style={styles.emptyStateText}>Tất cả đều an toàn! 🎉</Text>
        </View>
      )}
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
  header: {
    backgroundColor: '#f97316',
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
  statsContainer: {
    flexDirection: 'row',
    padding: 16,
    gap: 8,
  },
  statBox: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  statRed: {
    backgroundColor: '#fee2e2',
  },
  statYellow: {
    backgroundColor: '#fef3c7',
  },
  statGray: {
    backgroundColor: '#f3f4f6',
  },
  statGreen: {
    backgroundColor: '#d1fae5',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
  },
  statLabel: {
    fontSize: 10,
    color: '#6b7280',
    marginTop: 4,
    textAlign: 'center',
  },
  listContainer: {
    padding: 16,
  },
  alertCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  alertHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  alertTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  alertTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginLeft: 8,
  },
  severityBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  severityText: {
    fontSize: 12,
    fontWeight: '600',
  },
  alertDescription: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 12,
    lineHeight: 20,
  },
  alertMeta: {
    marginBottom: 12,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  metaText: {
    fontSize: 12,
    color: '#6b7280',
    marginLeft: 4,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    alignSelf: 'flex-start',
    marginBottom: 12,
  },
  statusResolved: {
    backgroundColor: '#d1fae5',
  },
  statusPending: {
    backgroundColor: '#fed7aa',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  statusResolvedText: {
    color: '#059669',
  },
  statusPendingText: {
    color: '#c2410c',
  },
  acknowledgeButton: {
    backgroundColor: '#10b981',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 12,
  },
  acknowledgeButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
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

export default ParentAlertsCenterScreen;
