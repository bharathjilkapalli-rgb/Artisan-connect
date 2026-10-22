import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { Text, View, StyleSheet } from 'react-native';
import { COLORS, FONTS, SHADOWS } from '../theme';
import AICopilot from '../components/AICopilot';
import { UserProvider } from '../context/UserContext';
import { LanguageProvider } from '../context/LanguageContext';

import SplashScreen from '../screens/SplashScreen';
import WelcomeScreen from '../screens/WelcomeScreen';
import LanguageScreen from '../screens/LanguageScreen';
import RegisterScreen from '../screens/RegisterScreen';
import HomeScreen from '../screens/main/HomeScreen';
import ProductsScreen from '../screens/main/ProductsScreen';
import OrdersScreen from '../screens/main/OrdersScreen';
import InsightsScreen from '../screens/main/InsightsScreen';
import ProfileScreen from '../screens/main/ProfileScreen';
import AddProductScreen from '../screens/product/AddProductScreen';
import VoiceInputScreen from '../screens/product/VoiceInputScreen';
import AIProcessingScreen from '../screens/product/AIProcessingScreen';
import ProductResultScreen from '../screens/product/ProductResultScreen';
import SmartPricingScreen from '../screens/product/SmartPricingScreen';
import ReviewPublishScreen from '../screens/product/ReviewPublishScreen';
import ONDCScreen from '../screens/product/ONDCScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

const TabIcon = ({ icon, label, focused }: { icon: string; label: string; focused: boolean }) => (
  <View style={tabStyles.iconContainer}>
    <Text style={[tabStyles.icon, focused && tabStyles.iconFocused]}>{icon}</Text>
    <Text style={[tabStyles.label, focused && tabStyles.labelFocused]}>{label}</Text>
  </View>
);

const tabStyles = StyleSheet.create({
  iconContainer: { alignItems: 'center', justifyContent: 'center', paddingTop: 6 },
  icon: { fontSize: 20, color: COLORS.textSecondary },
  iconFocused: { color: COLORS.primary },
  label: { fontSize: 10, color: COLORS.textSecondary, marginTop: 2 },
  labelFocused: { color: COLORS.primary, fontWeight: '600' },
});

function MainTabs() {
  return (
    <View style={{ flex: 1 }}>
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarStyle: {
            height: 65,
            paddingBottom: 8,
            paddingTop: 4,
            backgroundColor: COLORS.surface,
            borderTopColor: COLORS.border,
            ...SHADOWS.sm,
          },
          tabBarShowLabel: false,
        }}
      >
        <Tab.Screen
          name="Home"
          component={HomeScreen}
          options={{ tabBarIcon: ({ focused }) => <TabIcon icon="🏠" label="Home" focused={focused} /> }}
        />
        <Tab.Screen
          name="Products"
          component={ProductsScreen}
          options={{ tabBarIcon: ({ focused }) => <TabIcon icon="🛍" label="Products" focused={focused} /> }}
        />
        <Tab.Screen
          name="Orders"
          component={OrdersScreen}
          options={{ tabBarIcon: ({ focused }) => <TabIcon icon="📦" label="Orders" focused={focused} /> }}
        />
        <Tab.Screen
          name="Insights"
          component={InsightsScreen}
          options={{ tabBarIcon: ({ focused }) => <TabIcon icon="📊" label="Insights" focused={focused} /> }}
        />
        <Tab.Screen
          name="Profile"
          component={ProfileScreen}
          options={{ tabBarIcon: ({ focused }) => <TabIcon icon="👤" label="Profile" focused={focused} /> }}
        />
      </Tab.Navigator>
    </View>
  );
}

export default function AppNavigator() {
  return (
    <LanguageProvider>
      <UserProvider>
        <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Splash" component={SplashScreen} />
        <Stack.Screen name="Welcome" component={WelcomeScreen} />
        <Stack.Screen name="Language" component={LanguageScreen} />
        <Stack.Screen name="Register" component={RegisterScreen} />
        <Stack.Screen name="Main" component={MainTabs} />
        <Stack.Screen name="AddProduct" component={AddProductScreen} options={{ presentation: 'modal' }} />
        <Stack.Screen name="VoiceInput" component={VoiceInputScreen} />
        <Stack.Screen name="AIProcessing" component={AIProcessingScreen} />
        <Stack.Screen name="ProductResult" component={ProductResultScreen} />
        <Stack.Screen name="SmartPricing" component={SmartPricingScreen} />
        <Stack.Screen name="ReviewPublish" component={ReviewPublishScreen} />
        <Stack.Screen name="ONDC" component={ONDCScreen} />
      </Stack.Navigator>
      <AICopilot />
    </NavigationContainer>
      </UserProvider>
    </LanguageProvider>
  );
}
