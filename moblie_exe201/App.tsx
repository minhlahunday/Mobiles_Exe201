
import React from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  SafeAreaView, 
  ScrollView 
} from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { AuthProvider } from './src/contexts/AuthContext';
import LoginScreen from './src/screens/LoginScreen';
import ParentDashboardScreen from './src/screens/parent/ParentDashboardScreen';
import ParentLiveViewScreen from './src/screens/parent/ParentLiveViewScreen';
import ParentAlertsCenterScreen from './src/screens/parent/ParentAlertsCenterScreen';
import ParentChildProfileScreen from './src/screens/parent/ParentChildProfileScreen';
import ParentBehaviorReportsScreen from './src/screens/parent/ParentBehaviorReportsScreen';
import ParentDangerZonesScreen from './src/screens/parent/ParentDangerZonesScreen';
import ParentPackageManagementScreen from './src/screens/parent/ParentPackageManagementScreen';
import ParentAccountSettingsScreen from './src/screens/parent/ParentAccountSettingsScreen';
import { Ionicons } from '@expo/vector-icons';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function ParentTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: any;

          if (route.name === 'Dashboard') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'LiveView') {
            iconName = focused ? 'videocam' : 'videocam-outline';
          } else if (route.name === 'Alerts') {
            iconName = focused ? 'notifications' : 'notifications-outline';
          } else if (route.name === 'Profile') {
            iconName = focused ? 'person' : 'person-outline';
          } else if (route.name === 'More') {
            iconName = focused ? 'menu' : 'menu-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#2563eb',
        tabBarInactiveTintColor: 'gray',
        headerShown: false,
      })}
    >
      <Tab.Screen name="Dashboard" component={ParentDashboardScreen} options={{ title: 'Tổng quan' }} />
      <Tab.Screen name="LiveView" component={ParentLiveViewScreen} options={{ title: 'Trực tiếp' }} />
      <Tab.Screen name="Alerts" component={ParentAlertsCenterScreen} options={{ title: 'Cảnh báo' }} />
      <Tab.Screen name="Profile" component={ParentChildProfileScreen} options={{ title: 'Hồ sơ' }} />
      <Tab.Screen name="More" component={MoreMenuScreen} options={{ title: 'Thêm' }} />
    </Tab.Navigator>
  );
}

function MoreMenuScreen({ navigation }: any) {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f9fafb' }}>
      <ScrollView>
        <View style={{ padding: 16 }}>
          <TouchableOpacity
            onPress={() => navigation.navigate('Reports')}
            style={{ backgroundColor: 'white', padding: 16, borderRadius: 12, marginBottom: 12 }}
          >
            <Text style={{ fontSize: 16, fontWeight: '600' }}>📊 Báo cáo hành vi</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => navigation.navigate('DangerZones')}
            style={{ backgroundColor: 'white', padding: 16, borderRadius: 12, marginBottom: 12 }}
          >
            <Text style={{ fontSize: 16, fontWeight: '600' }}>🗺️ Vùng nguy hiểm</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => navigation.navigate('Packages')}
            style={{ backgroundColor: 'white', padding: 16, borderRadius: 12, marginBottom: 12 }}
          >
            <Text style={{ fontSize: 16, fontWeight: '600' }}>📦 Gói dịch vụ</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => navigation.navigate('Settings')}
            style={{ backgroundColor: 'white', padding: 16, borderRadius: 12, marginBottom: 12 }}
          >
            <Text style={{ fontSize: 16, fontWeight: '600' }}>⚙️ Cài đặt</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="ParentHome" component={ParentTabs} />
          <Stack.Screen name="Reports" component={ParentBehaviorReportsScreen} />
          <Stack.Screen name="DangerZones" component={ParentDangerZonesScreen} />
          <Stack.Screen name="Packages" component={ParentPackageManagementScreen} />
          <Stack.Screen name="Settings" component={ParentAccountSettingsScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </AuthProvider>
  );
}
