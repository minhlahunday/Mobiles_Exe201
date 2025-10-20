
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
// import { BarChart } from 'react-native-chart-kit';

const { width } = Dimensions.get('window');

const ParentBehaviorReportsScreen = ({ navigation }: any) => {
  const [timeRange, setTimeRange] = useState('week');
  const [reportType, setReportType] = useState('activity');

  const activityData = [
    { day: 'T2', active: 85, wandering: 10, climbing: 5, label: 'Thứ 2' },
    { day: 'T3', active: 90, wandering: 8, climbing: 2, label: 'Thứ 3' },
    { day: 'T4', active: 75, wandering: 15, climbing: 10, label: 'Thứ 4' },
    { day: 'T5', active: 88, wandering: 7, climbing: 5, label: 'Thứ 5' },
    { day: 'T6', active: 92, wandering: 5, climbing: 3, label: 'Thứ 6' },
    { day: 'T7', active: 80, wandering: 12, climbing: 8, label: 'Thứ 7' },
    { day: 'CN', active: 85, wandering: 10, climbing: 5, label: 'Chủ nhật' },
  ];

  const behaviorProfile = {
    frequentBehaviors: [
      { behavior: 'Chơi tích cực', percentage: 75, trend: 'up' },
      { behavior: 'Hoạt động yên tĩnh', percentage: 60, trend: 'stable' },
      { behavior: 'Tương tác xã hội', percentage: 85, trend: 'up' },
      { behavior: 'Lang thang', percentage: 15, trend: 'down' },
      { behavior: 'Leo trèo', percentage: 8, trend: 'down' },
    ],
    riskFactors: [
      { factor: 'Khu vực không giám sát', level: 'Thấp', color: '#10b981' },
      { factor: 'Thời gian hoạt động cao', level: 'Trung bình', color: '#f59e0b' },
      { factor: 'Tương tác với bạn bè', level: 'Thấp', color: '#10b981' },
    ],
  };


  const getTrendIcon = (trend: string) => {
    if (trend === 'up') return 'trending-up';
    if (trend === 'down') return 'trending-down';
    return 'remove';
  };

  const getTrendColor = (trend: string) => {
    if (trend === 'up') return '#10b981';
    if (trend === 'down') return '#ef4444';
    return '#6b7280';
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
            <Text style={styles.headerTitle}>📊 Báo cáo hành vi</Text>
            <Text style={styles.headerSubtitle}>Phân tích chi tiết hoạt động</Text>
          </View>
          <TouchableOpacity style={styles.downloadButton}>
            <Ionicons name="download-outline" size={24} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* Report Controls */}
        <View style={styles.controlsCard}>
          <Text style={styles.controlsTitle}>⚙️ Cài đặt báo cáo</Text>
          
          <View style={styles.controlRow}>
            <Text style={styles.controlLabel}>Khoảng thời gian</Text>
            <View style={styles.buttonGroup}>
              {['day', 'week', 'month'].map((range) => (
                <TouchableOpacity
                  key={range}
                  style={[
                    styles.controlButton,
                    timeRange === range && styles.controlButtonActive,
                  ]}
                  onPress={() => setTimeRange(range)}
                >
                  <Text
                    style={[
                      styles.controlButtonText,
                      timeRange === range && styles.controlButtonTextActive,
                    ]}
                  >
                    {range === 'day' ? 'Ngày' : range === 'week' ? 'Tuần' : 'Tháng'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.controlRow}>
            <Text style={styles.controlLabel}>Loại báo cáo</Text>
            <View style={styles.buttonGroup}>
              {['activity', 'behavior'].map((type) => (
                <TouchableOpacity
                  key={type}
                  style={[
                    styles.controlButton,
                    reportType === type && styles.controlButtonActive,
                  ]}
                  onPress={() => setReportType(type)}
                >
                  <Text
                    style={[
                      styles.controlButtonText,
                      reportType === type && styles.controlButtonTextActive,
                    ]}
                  >
                    {type === 'activity' ? 'Hoạt động' : 'Hành vi'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        {/* Activity Chart */}
        <View style={styles.chartCard}>
          <View style={styles.chartHeader}>
            <Text style={styles.chartTitle}>📈 Tổng quan hoạt động tuần</Text>
            <Ionicons name="bar-chart-outline" size={24} color="#7c3aed" />
          </View>

          {/* Simple Bar Chart */}
          <View style={styles.chartContainer}>
            <View style={styles.chartBars}>
              {activityData.map((day, index) => (
                <View key={index} style={styles.chartBarContainer}>
                  <View style={styles.chartBarWrapper}>
                    <View
                      style={[
                        styles.chartBar,
                        {
                          height: `${day.active}%`,
                          backgroundColor: '#7c3aed',
                        },
                      ]}
                    />
                  </View>
                  <Text style={styles.chartBarLabel}>{day.day}</Text>
                  <Text style={styles.chartBarValue}>{day.active}%</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Activity Breakdown */}
          <View style={styles.activityBreakdown}>
            {activityData.map((day, index) => (
              <View key={index} style={styles.activityDay}>
                <Text style={styles.activityDayLabel}>{day.label}</Text>
                <View style={styles.activityBar}>
                  <View
                    style={[styles.activitySegment, styles.activityActive, { width: `${day.active}%` }]}
                  />
                  <View
                    style={[styles.activitySegment, styles.activityWandering, { width: `${day.wandering}%` }]}
                  />
                  <View
                    style={[styles.activitySegment, styles.activityClimbing, { width: `${day.climbing}%` }]}
                  />
                </View>
              </View>
            ))}
          </View>

          <View style={styles.legend}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#10b981' }]} />
              <Text style={styles.legendText}>Chơi tích cực</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#f59e0b' }]} />
              <Text style={styles.legendText}>Lang thang</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#ef4444' }]} />
              <Text style={styles.legendText}>Leo trèo</Text>
            </View>
          </View>
        </View>

        {/* Behavior Profile */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🎯 Hành vi thường xuyên</Text>
          {behaviorProfile.frequentBehaviors.map((item, index) => (
            <View key={index} style={styles.behaviorItem}>
              <View style={styles.behaviorHeader}>
                <Text style={styles.behaviorName}>{item.behavior}</Text>
                <View style={styles.behaviorTrend}>
                  <Ionicons
                    name={getTrendIcon(item.trend)}
                    size={16}
                    color={getTrendColor(item.trend)}
                  />
                  <Text style={[styles.behaviorPercentage, { color: getTrendColor(item.trend) }]}>
                    {item.percentage}%
                  </Text>
                </View>
              </View>
              <View style={styles.progressBar}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${item.percentage}%`,
                      backgroundColor: getTrendColor(item.trend),
                    },
                  ]}
                />
              </View>
            </View>
          ))}
        </View>

        {/* Risk Assessment */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🛡️ Đánh giá rủi ro</Text>
          {behaviorProfile.riskFactors.map((item, index) => (
            <View key={index} style={styles.riskItem}>
              <Text style={styles.riskFactor}>{item.factor}</Text>
              <View style={[styles.riskBadge, { backgroundColor: `${item.color}20` }]}>
                <Text style={[styles.riskLevel, { color: item.color }]}>
                  Rủi ro {item.level}
                </Text>
              </View>
            </View>
          ))}
        </View>

        {/* AI Recommendations */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🤖 Khuyến nghị từ AI</Text>
          
          <View style={[styles.recommendationCard, styles.recommendationPositive]}>
            <Text style={styles.recommendationTitle}>✅ Điểm tích cực</Text>
            <Text style={styles.recommendationText}>
              Em có kỹ năng tương tác xã hội tốt. Hãy tiếp tục khuyến khích các hoạt động nhóm.
            </Text>
          </View>

          <View style={[styles.recommendationCard, styles.recommendationWarning]}>
            <Text style={styles.recommendationTitle}>⚠️ Cần chú ý</Text>
            <Text style={styles.recommendationText}>
              Theo dõi hành vi leo trèo trong giờ chơi. Cân nhắc tăng cường giám sát.
            </Text>
          </View>

          <View style={[styles.recommendationCard, styles.recommendationSuccess]}>
            <Text style={styles.recommendationTitle}>📈 Tiến bộ đáng chú ý</Text>
            <Text style={styles.recommendationText}>
              Cải thiện đáng kể trong việc ở trong khu vực được phép. Sự cố giảm 40%.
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
    backgroundColor: '#7c3aed',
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
  downloadButton: {
    padding: 8,
  },
  controlsCard: {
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
  controlsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 16,
  },
  controlRow: {
    marginBottom: 16,
  },
  controlLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  buttonGroup: {
    flexDirection: 'row',
    gap: 8,
  },
  controlButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    alignItems: 'center',
  },
  controlButtonActive: {
    backgroundColor: '#7c3aed',
    borderColor: '#7c3aed',
  },
  controlButtonText: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '500',
  },
  controlButtonTextActive: {
    color: '#fff',
  },
  chartCard: {
    backgroundColor: '#fff',
    margin: 16,
    marginTop: 0,
    padding: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111827',
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  chartContainer: {
    paddingVertical: 16,
  },
  chartBars: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    height: 200,
    paddingHorizontal: 16,
  },
  chartBarContainer: {
    alignItems: 'center',
    flex: 1,
  },
  chartBarWrapper: {
    height: 150,
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginBottom: 8,
  },
  chartBar: {
    width: 24,
    borderRadius: 12,
    minHeight: 4,
  },
  chartBarLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 4,
  },
  chartBarValue: {
    fontSize: 10,
    color: '#6b7280',
  },
  activityBreakdown: {
    marginTop: 16,
  },
  activityDay: {
    marginBottom: 12,
  },
  activityDayLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 4,
  },
  activityBar: {
    flexDirection: 'row',
    height: 24,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#f3f4f6',
  },
  activitySegment: {
    height: '100%',
  },
  activityActive: {
    backgroundColor: '#10b981',
  },
  activityWandering: {
    backgroundColor: '#f59e0b',
  },
  activityClimbing: {
    backgroundColor: '#ef4444',
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 16,
    gap: 16,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 6,
  },
  legendText: {
    fontSize: 12,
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
  behaviorItem: {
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
  behaviorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  behaviorName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  behaviorTrend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  behaviorPercentage: {
    fontSize: 14,
    fontWeight: '600',
  },
  progressBar: {
    height: 8,
    backgroundColor: '#f3f4f6',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  riskItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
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
  riskFactor: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    flex: 1,
  },
  riskBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  riskLevel: {
    fontSize: 12,
    fontWeight: '600',
  },
  recommendationCard: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  recommendationPositive: {
    backgroundColor: '#dbeafe',
  },
  recommendationWarning: {
    backgroundColor: '#fef3c7',
  },
  recommendationSuccess: {
    backgroundColor: '#d1fae5',
  },
  recommendationTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  recommendationText: {
    fontSize: 13,
    lineHeight: 20,
    color: '#374151',
  },
});

export default ParentBehaviorReportsScreen;
