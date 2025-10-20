
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface Package {
  id: number;
  name: string;
  price: number;
  duration_days: number;
  camera_limit: number;
  ai_features: string;
  storage_days: number;
  description?: string;
  is_active: boolean;
}

interface PaymentHistory {
  id: number;
  amount: number;
  method: string;
  status: string;
  transaction_id: string;
  transaction_date: string;
  package?: {
    id: number;
    name: string;
    duration_days: number;
  };
}

const ParentPackageManagementScreen = ({ navigation }: any) => {
  const [packages, setPackages] = useState<Package[]>([]);
  const [paymentHistory, setPaymentHistory] = useState<PaymentHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [purchasing, setPurchasing] = useState<number | null>(null);

  const loadPackages = async () => {
    try {
      const response = await fetch('http://127.0.0.1:8000/api/packages');
      if (response.ok) {
        const data = await response.json();
        setPackages(data);
      }
    } catch (error) {
      console.error('Error loading packages:', error);
    }
  };

  const loadPaymentHistory = async () => {
    try {
      const token = localStorage.getItem('smart-child-token');
      const user = JSON.parse(localStorage.getItem('smart-child-user') || '{}');
      const response = await fetch(`http://127.0.0.1:8000/api/payments/user/${user.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setPaymentHistory(data);
      }
    } catch (error) {
      console.error('Error loading payment history:', error);
    }
  };

  const loadData = async () => {
    setLoading(true);
    await Promise.all([loadPackages(), loadPaymentHistory()]);
    setLoading(false);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const purchasePackage = async (packageId: number) => {
    if (purchasing === packageId) return;

    setPurchasing(packageId);
    try {
      const token = localStorage.getItem('smart-child-token');
      const response = await fetch(
        `http://127.0.0.1:8000/api/package-service/${packageId}/purchase`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        Alert.alert('Thành công', 'Tạo giao dịch thành công!');
        // Navigate to payment page
        // navigation.navigate('Payment', { paymentData: data });
      } else {
        const error = await response.json();
        Alert.alert('Lỗi', error.detail || 'Không thể tạo giao dịch');
      }
    } catch (error) {
      Alert.alert('Lỗi', 'Lỗi kết nối');
    } finally {
      setTimeout(() => setPurchasing(null), 2000);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(price);
  };

  const parseAIFeatures = (features: string) => {
    try {
      return JSON.parse(features);
    } catch {
      return [];
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  if (loading && !refreshing) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={styles.loadingText}>Đang tải dữ liệu...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>📦 Quản lý Gói Dịch Vụ</Text>
            <Text style={styles.headerSubtitle}>Mua và quản lý các gói dịch vụ</Text>
          </View>
        </View>

        {/* Packages List */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Chọn gói dịch vụ</Text>
          {packages.map((pkg) => (
            <View key={pkg.id} style={styles.packageCard}>
              <View style={styles.packageHeader}>
                <View>
                  <Text style={styles.packageName}>{pkg.name}</Text>
                  <Text style={styles.packageDescription}>
                    {pkg.description || 'Gói dịch vụ giám sát thông minh'}
                  </Text>
                </View>
              </View>

              <View style={styles.priceContainer}>
                <Text style={styles.price}>{formatPrice(pkg.price)}</Text>
                <Text style={styles.duration}>/ {pkg.duration_days} ngày</Text>
              </View>

              <View style={styles.featuresContainer}>
                <View style={styles.featureRow}>
                  <Ionicons name="videocam" size={20} color="#2563eb" />
                  <Text style={styles.featureText}>
                    Giới hạn <Text style={styles.featureBold}>{pkg.camera_limit} camera</Text>
                  </Text>
                </View>
                <View style={styles.featureRow}>
                  <Ionicons name="server" size={20} color="#10b981" />
                  <Text style={styles.featureText}>
                    Lưu trữ <Text style={styles.featureBold}>{pkg.storage_days} ngày</Text>
                  </Text>
                </View>
                <View style={styles.featureRow}>
                  <Ionicons name="bulb" size={20} color="#7c3aed" />
                  <Text style={styles.featureText}>
                    <Text style={styles.featureBold}>
                      {parseAIFeatures(pkg.ai_features).length} tính năng AI
                    </Text>
                  </Text>
                </View>
              </View>

              <View style={styles.aiFeaturesContainer}>
                {parseAIFeatures(pkg.ai_features).map((feature: string, index: number) => (
                  <View key={index} style={styles.aiFeatureBadge}>
                    <Text style={styles.aiFeatureText}>{feature}</Text>
                  </View>
                ))}
              </View>

              <TouchableOpacity
                style={styles.purchaseButton}
                onPress={() => purchasePackage(pkg.id)}
                disabled={purchasing === pkg.id}
              >
                {purchasing === pkg.id ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <>
                    <Ionicons name="card" size={20} color="#fff" />
                    <Text style={styles.purchaseButtonText}>Chọn gói này</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          ))}
        </View>

        {/* Payment History */}
        {paymentHistory.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Lịch sử thanh toán</Text>
            {paymentHistory.map((payment) => (
              <View key={payment.id} style={styles.historyCard}>
                <View style={styles.historyHeader}>
                  <View>
                    <Text style={styles.historyPackage}>
                      {payment.package?.name || 'N/A'}
                    </Text>
                    <Text style={styles.historyDuration}>
                      {payment.package?.duration_days} ngày
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.statusBadge,
                      payment.status === 'Success'
                        ? styles.statusSuccess
                        : payment.status === 'Failed'
                        ? styles.statusFailed
                        : styles.statusPending,
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusText,
                        payment.status === 'Success'
                          ? styles.statusSuccessText
                          : payment.status === 'Failed'
                          ? styles.statusFailedText
                          : styles.statusPendingText,
                      ]}
                    >
                      {payment.status === 'Success'
                        ? 'Thành công'
                        : payment.status === 'Failed'
                        ? 'Thất bại'
                        : 'Đang chờ'}
                    </Text>
                  </View>
                </View>

                <View style={styles.historyDetails}>
                  <View style={styles.historyDetailRow}>
                    <Text style={styles.historyLabel}>Số tiền:</Text>
                    <Text style={styles.historyValue}>{formatPrice(payment.amount)}</Text>
                  </View>
                  <View style={styles.historyDetailRow}>
                    <Text style={styles.historyLabel}>Ngày giao dịch:</Text>
                    <Text style={styles.historyValue}>{formatDate(payment.transaction_date)}</Text>
                  </View>
                  <View style={styles.historyDetailRow}>
                    <Text style={styles.historyLabel}>Mã giao dịch:</Text>
                    <Text style={[styles.historyValue, styles.historyValueMono]}>
                      {payment.transaction_id}
                    </Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}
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
    backgroundColor: '#2563eb',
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
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 16,
  },
  packageCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: '#e5e7eb',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  packageHeader: {
    marginBottom: 16,
  },
  packageName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
  },
  packageDescription: {
    fontSize: 14,
    color: '#6b7280',
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 16,
  },
  price: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#2563eb',
    marginRight: 8,
  },
  duration: {
    fontSize: 16,
    color: '#6b7280',
  },
  featuresContainer: {
    marginBottom: 16,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    marginBottom: 8,
  },
  featureText: {
    fontSize: 14,
    color: '#374151',
    marginLeft: 12,
  },
  featureBold: {
    fontWeight: '600',
    color: '#111827',
  },
  aiFeaturesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
    gap: 8,
  },
  aiFeatureBadge: {
    backgroundColor: '#dbeafe',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  aiFeatureText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1e40af',
  },
  purchaseButton: {
    backgroundColor: '#2563eb',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  purchaseButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  historyCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  historyPackage: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  historyDuration: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusSuccess: {
    backgroundColor: '#d1fae5',
  },
  statusFailed: {
    backgroundColor: '#fee2e2',
  },
  statusPending: {
    backgroundColor: '#fef3c7',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  statusSuccessText: {
    color: '#059669',
  },
  statusFailedText: {
    color: '#dc2626',
  },
  statusPendingText: {
    color: '#d97706',
  },
  historyDetails: {
    gap: 8,
  },
  historyDetailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  historyLabel: {
    fontSize: 14,
    color: '#6b7280',
  },
  historyValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  historyValueMono: {
    fontFamily: 'monospace',
    fontSize: 12,
  },
  loadingText: {
    fontSize: 16,
    color: '#6b7280',
    marginTop: 16,
  },
});

export default ParentPackageManagementScreen;
