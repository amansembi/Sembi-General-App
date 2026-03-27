import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../constants';

import HomeScreen from '../screens/Home/HomeScreen';
import CartScreen from '../screens/Cart/CartScreen';
import OrdersScreen from '../screens/Orders/OrdersScreen';
import ProfileScreen from '../screens/Profile/ProfileScreen';

const Tab = createBottomTabNavigator();

function TabIcon({ name, focused }: { name: string; focused: boolean }) {
    const icons: Record<string, string> = {
        Home: '🏠',
        Cart: '🛒',
        Orders: '📋',
        Profile: '👤',
    };
    return (
        <View style={[styles.tabIcon, focused && styles.tabIconActive]}>
            <Text style={styles.tabIconText}>{icons[name] || '•'}</Text>
        </View>
    );
}

export default function MainTabs() {
    return (
        <Tab.Navigator
            screenOptions={({ route }) => ({
                tabBarIcon: ({ focused }) => <TabIcon name={route.name} focused={focused} />,
                tabBarActiveTintColor: COLORS.primary,
                tabBarInactiveTintColor: COLORS.textSecondary,
                tabBarStyle: styles.tabBar,
                tabBarLabelStyle: styles.tabLabel,
                headerStyle: { backgroundColor: COLORS.primary },
                headerTintColor: '#fff',
                headerTitleStyle: { fontWeight: '600', fontSize: 18 },
            })}
        >
            <Tab.Screen name="Home" component={HomeScreen} options={{ title: 'Sembi Store' }} />
            <Tab.Screen name="Cart" component={CartScreen} options={{ title: 'Cart' }} />
            <Tab.Screen name="Orders" component={OrdersScreen} options={{ title: 'Orders' }} />
            <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: 'Profile' }} />
        </Tab.Navigator>
    );
}

const styles = StyleSheet.create({
    tabBar: {
        backgroundColor: COLORS.surface,
        borderTopColor: COLORS.border,
        paddingTop: 8,
    },
    tabLabel: {
        fontSize: 12,
        fontWeight: '500',
    },
    tabIcon: {
        padding: 4,
        borderRadius: 8,
    },
    tabIconActive: {
        backgroundColor: `${COLORS.primary}20`,
    },
    tabIconText: {
        fontSize: 20,
    },
});
