
import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

const ParentDangerZonesScreen = ({ navigation }: any) => {
  const [showZones, setShowZones] = useState(true);
  const [selectedZone, setSelectedZone] = useState<string | null>(null);

  const dangerZones = [
    {
      id: 'playground-equipment',
      name: 'Thiết bị sân chơi cao',
      type: 'Nguy hiểm vật lý',
      level: 'Cao',
      description: 'Khu vực có thiết bị chơi cao, nguy cơ ngã từ độ cao',
      alertCount: 12,
      lastIncident: '2 ngày trước',
      coordinates: { x: 150, y: 200 },
    },
    {
      id: 'kitchen-area',
      name: 'Khu vực bếp ăn',
      type: 'Nguy hiểm hóa chất',
      level: 'Rất cao',
      description: 'Khu vực có dụng cụ nấu ăn và hóa chất tẩy rửa',
      alertCount: 5,
      lastIncident: '1 tuần trước',
      coordinates: { x: 300, y: 150 },
    },
    {
      id: 'storage-room',
      name: 'Phòng kho',
      type: 'Khu vực hạn chế',
      level: 'Trung bình',
      description: 'Phòng chứa đồ dùng, không phù hợp cho trẻ em',
      alertCount: 3,
      lastIncident: '3 ngày trước',
      coordinates: { x: 450, y: 100 },
    },
    {
      id: 'stairs',
      name: 'Cầu thang bộ',
      type: 'Nguy hiểm ngã',
      level: 'Cao',
      description: 'Cầu thang có thể gây nguy hiểm nếu không có giám sát',
      alertCount: 8,
      lastIncident: '5 ngày trước',
      coordinates: { x: 100, y: 300 },
    },
  ];

  const recentAlerts = [
    {
      id: 1,
      zone: 'Thiết bị sân chơi cao',
      child: 'Nguyễn Minh An',
      time: '14:30',
      action: 'Đã can thiệp kịp thời',
      severity: 'Cao',
    },
    {
      id: 2,
      zone: 'Cầu thang bộ',
      child: 'Trần Thị Bích',
      time: '10:15',
      action: 'Nhắc nhở và hướng dẫn',
      severity: 'Trung bình',
    },
  ];

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'Rất cao':
        return '#ef4444';
      case 'Cao':
        return '#f59e0b';
      case 'Trung bình':
        return '#eab308';
      case 'Thấp':
        return '#10b981';
      default:
        return '#6b7280';
    }
  };

  const stats = {
    zones: dangerZones.length,
    alerts: dangerZones.reduce((sum, zone) => sum + zone.alertCount, 0),
    today: recentAlerts.length,
    effectiveness: 95,
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>🗺️ Bản đồ vùng nguy hiểm</Text>
            <Text style={styles.headerSubtitle}>Theo dõi các khu vực có nguy cơ cao</Text>
          </View>
          <TouchableOpacity onPress={() => setShowZones(!showZones)}>
            <Ionicons name={showZones ? 'eye-off' : 'eye'} size={24} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* Stats Overview */}
        <View style={styles.statsContainer}>
          <View style={[styles.statBox, { backgroundColor: '#fee2e2' }]}>
            <Text style={styles.statValue}>{stats.zones}</Text>
            <Text style={styles.statLabel}>Vùng nguy hiểm</Text>
          </View>
          <View style={[styles.statBox, { backgroundColor: '#fed7aa' }]}>
            <Text style={styles.statValue}>{stats.alerts}</Text>
            <Text style={styles.statLabel}>Cảnh báo tháng này</Text>
          </View>
          <View style={[styles.statBox, { backgroundColor: '#fef3c7' }]}>
            <Text style={styles.statValue}>{stats.today}</Text>
            <Text style={styles.statLabel}>Sự cố hôm nay</Text>
          </View>
          <View style={[styles.statBox, { backgroundColor: '#d1fae5' }]}>
            <Text style={styles.statValue}>{stats.effectiveness}%</Text>
            <Text style={styles.statLabel}>Hiệu quả</Text>
          </View>
        </View>

        {/* Interactive Map */}
        <View style={styles.mapCard}>
          <View style={styles.mapHeader}>
            <Text style={styles.mapTitle}>🗺️ Bản đồ trường học</Text>
            <View style={styles.viewModeBadge}>
              <Ionicons name="settings-outline" size={16} color="#6b7280" />
              <Text style={styles.viewModeText}>Phụ huynh</Text>
            </View>
          </View>

          <View style={styles.mapContainer}>
            <View style={styles.map}>
              <Text style={styles.mapPlaceholder}>Sơ đồ trường mầm non</Text>
              <Ionicons name="map-outline" size={48} color="#9ca3af" />

              {/* Danger Zone Markers */}
              {showZones &&
                dangerZones.map((zone) => (
                  <TouchableOpacity
                    key={zone.id}
                    style={[
                      styles.zoneMarker,
                      {
                        left: zone.coordinates.x,
                        top: zone.coordinates.y,
                        backgroundColor: getLevelColor(zone.level),
                      },
                    ]}
                    onPress={() => setSelectedZone(zone.id)}
                  >
                    <Ionicons name="warning" size={16} color="#fff" />
                  </TouchableOpacity>
                ))}
            </View>

            {/* Legend */}
            <View style={styles.legend}>
              <Text style={styles.legendTitle}>Mức độ nguy hiểm</Text>
              <View style={styles.legendItems}>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: '#ef4444' }]} />
                  <Text style={styles.legendText}>Rất cao</Text>
                </View>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: '#f59e0b' }]} />
                  <Text style={styles.legendText}>Cao</Text>
                </View>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: '#eab308' }]} />
                  <Text style={styles.legendText}>Trung bình</Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* Zone Details */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>⚠️ Danh sách vùng nguy hiểm</Text>
          {dangerZones.map((zone) => (
            <TouchableOpacity
              key={zone.id}
              style={[
                styles.zoneCard,
                selectedZone === zone.id && styles.zoneCardSelected,
              ]}
              onPress={() => setSelectedZone(zone.id)}
            >
              <View style={styles.zoneHeader}>
                <View style={styles.zoneTitleContainer}>
                  <Text style={styles.zoneName}>{zone.name}</Text>
                  <View
                    style={[styles.levelDot, { backgroundColor: getLevelColor(zone.level) }]}
                  />
                </View>
                <View style={styles.zoneType}>
                  <Text style={styles.zoneTypeText}>{zone.type}</Text>
                </View>
              </View>

              <Text style={styles.zoneDescription}>{zone.description}</Text>

              <View style={styles.zoneMeta}>
                <View style={styles.zoneMetaItem}>
                  <Ionicons name="notifications-outline" size={16} color="#6b7280" />
                  <Text style={styles.zoneMetaText}>{zone.alertCount} cảnh báo</Text>
                </View>
                <View style={styles.zoneMetaItem}>
                  <Ionicons name="time-outline" size={16} color="#6b7280" />
                  <Text style={styles.zoneMetaText}>{zone.lastIncident}</Text>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Recent Alerts */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🚨 Cảnh báo gần đây</Text>
          {recentAlerts.map((alert) => (
            <View key={alert.id} style={styles.alertCard}>
              <View style={styles.alertHeader}>
                <Text style={styles.alertChild}>{alert.child}</Text>
                <View
                  style={[
                    styles.severityBadge,
                    alert.severity === 'Cao' ? styles.severityHigh : styles.severityMedium,
                  ]}
                >
                  <Text style={styles.severityText}>{alert.severity}</Text>
                </View>
              </View>

              <Text style={styles.alertZone}>{alert.zone}</Text>

              <View style={styles.alertFooter}>
                <View style={styles.alertTime}>
                  <Ionicons name="time-outline" size={14} color="#6b7280" />
                  <Text style={styles.alertTimeText}>{alert.time}</Text>
                </View>
                <Text style={styles.alertAction}>{alert.action}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Safety Tips */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>💡 Lời khuyên an toàn</Text>

          <View style={[styles.tipCard, { backgroundColor: '#dbeafe' }]}>
            <Text style={styles.tipTitle}>🏃‍♂️ Giám sát chặt chẽ</Text>
            <Text style={styles.tipText}>
              Luôn đảm bảo trẻ em được giám sát khi ở gần các vùng nguy hiểm
            </Text>
          </View>

          <View style={[styles.tipCard, { backgroundColor: '#d1fae5' }]}>
            <Text style={styles.tipTitle}>📚 Giáo dục an toàn</Text>
            <Text style={styles.tipText}>
              Dạy trẻ nhận biết và tránh xa các khu vực nguy hiểm
            </Text>
          </View>

          <View style={[styles.tipCard, { backgroundColor: '#fef3c7' }]}>
            <Text style={styles.tipTitle}>🔔 Cảnh báo kịp thời</Text>
            <Text style={styles.tipText}>
              Hệ thống sẽ gửi thông báo ngay khi phát hiện trẻ ở vùng nguy hiểm
            </Text>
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
  header: {
    backgroundColor: '#ef4444',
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
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
  },
  statLabel: {
    fontSize: 10,
    color: '#6b7280',
    marginTop: 4,
    textAlign: 'center',
  },
  mapCard: {
    backgroundColor: '#fff',
    margin: 16,
    marginTop: 0,
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  mapHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  mapTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111827',
  },
  viewModeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  viewModeText: {
    fontSize: 12,
    color: '#6b7280',
  },
  mapContainer: {
    position: 'relative',
  },
  map: {
    height: 300,
    backgroundColor: '#f0fdf4',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#e5e7eb',
    justifyContent: 'center',
    alignItems: 'center',
  },
  mapPlaceholder: {
    fontSize: 14,
    color: '#9ca3af',
    marginBottom: 8,
  },
  zoneMarker: {
    position: 'absolute',
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    opacity: 0.9,
  },
  legend: {
    marginTop: 16,
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  legendTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  legendItems: {
    gap: 4,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  legendText: {
    fontSize: 11,
    color: '#6b7280',
  },
  section: {
    padding: 16,
    paddingTop: 0,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 12,
  },
  zoneCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#e5e7eb',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  zoneCardSelected: {
    borderColor: '#3b82f6',
    backgroundColor: '#eff6ff',
  },
  zoneHeader: {
    marginBottom: 8,
  },
  zoneTitleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  zoneName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    flex: 1,
  },
  levelDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  zoneType: {
    alignSelf: 'flex-start',
  },
  zoneTypeText: {
    fontSize: 12,
    color: '#6b7280',
  },
  zoneDescription: {
    fontSize: 14,
    color: '#6b7280',
    lineHeight: 20,
    marginBottom: 12,
  },
  zoneMeta: {
    flexDirection: 'row',
    gap: 16,
  },
  zoneMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  zoneMetaText: {
    fontSize: 12,
    color: '#6b7280',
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
  alertChild: {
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
  alertZone: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 8,
  },
  alertFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  alertTime: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  alertTimeText: {
    fontSize: 12,
    color: '#6b7280',
  },
  alertAction: {
    fontSize: 12,
    color: '#6b7280',
  },
  tipCard: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  tipTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  tipText: {
    fontSize: 13,
    lineHeight: 20,
    color: '#374151',
  },
});

export default ParentDangerZonesScreen;
