import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import Toast from 'react-native-toast-message';
import AppNavigator from './src/navigation/AppNavigator';
import { useAuthStore } from './src/store';
import { setOnLogout } from './src/utils/authCallbacks';

const queryClient = new QueryClient({
    defaultOptions: {
        queries: { retry: 1, staleTime: 30000 },
    },
});

function AppContent() {
    const hydrate = useAuthStore((s) => s.hydrate);

    useEffect(() => {
        hydrate();
    }, [hydrate]);

    useEffect(() => {
        setOnLogout(() => queryClient.clear());
    }, []);

    return (
        <>
            <AppNavigator />
            <StatusBar style="auto" />
            <Toast />
        </>
    );
}

export default function App() {
    return (
        <QueryClientProvider client={queryClient}>
            <AppContent />
        </QueryClientProvider>
    );
}
