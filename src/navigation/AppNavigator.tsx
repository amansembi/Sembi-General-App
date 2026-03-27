import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuthStore } from '../store';

import LoginScreen from '../screens/Auth/LoginScreen';
import RegisterScreen from '../screens/Auth/RegisterScreen';
import MainTabs from './MainTabs';
import ProductDetailScreen from '../screens/Product/ProductDetailScreen';
import CheckoutScreen from '../screens/Cart/CheckoutScreen';
import OrderDetailScreen from '../screens/Orders/OrderDetailScreen';
import AddressesScreen from '../screens/Profile/AddressesScreen';

export type RootStackParamList = {
    Login: undefined;
    Register: undefined;
    Main: undefined;
    ProductDetail: { productId: string };
    Checkout: undefined;
    OrderDetail: { orderId: string };
    Addresses: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppNavigator() {
    const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
    const hydrated = useAuthStore((s) => s._hydrated);

    if (!hydrated) {
        return null; // or a splash screen
    }

    return (
        <NavigationContainer>
            {!isAuthenticated ? (
                <Stack.Navigator screenOptions={{ headerShown: false }}>
                    <Stack.Screen name="Login" component={LoginScreen} />
                    <Stack.Screen name="Register" component={RegisterScreen} />
                </Stack.Navigator>
            ) : (
                <Stack.Navigator screenOptions={{ headerShown: false }}>
                    <Stack.Screen name="Main" component={MainTabs} />
                    <Stack.Screen
                        name="ProductDetail"
                        component={ProductDetailScreen}
                        options={{ headerShown: true, title: 'Product' }}
                    />
                    <Stack.Screen
                        name="Checkout"
                        component={CheckoutScreen}
                        options={{ headerShown: true, title: 'Checkout' }}
                    />
                    <Stack.Screen
                        name="OrderDetail"
                        component={OrderDetailScreen}
                        options={{ headerShown: true, title: 'Order Details' }}
                    />
                    <Stack.Screen
                        name="Addresses"
                        component={AddressesScreen}
                        options={{ headerShown: true, title: 'My Addresses' }}
                    />
                </Stack.Navigator>
            )}
        </NavigationContainer>
    );
}
