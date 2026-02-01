import { useEffect, useState } from 'react';
import { apiClient } from '../api/client';

/**
 * Hook to monitor backend connectivity status
 */
export function useNetworkStatus() {
    const [isBackendReachable, setIsBackendReachable] = useState(true);
    const [isChecking, setIsChecking] = useState(false);
    const [lastChecked, setLastChecked] = useState<Date | null>(null);

    useEffect(() => {
        // Check backend connectivity on mount
        checkBackendConnectivity();

        // Set up periodic checks (every 30 seconds)
        const interval = setInterval(() => {
            checkBackendConnectivity();
        }, 30000);

        return () => {
            clearInterval(interval);
        };
    }, []);

    const checkBackendConnectivity = async () => {
        setIsChecking(true);
        try {
            const reachable = await apiClient.checkConnection();
            setIsBackendReachable(reachable);
            setLastChecked(new Date());
        } catch {
            setIsBackendReachable(false);
            setLastChecked(new Date());
        } finally {
            setIsChecking(false);
        }
    };

    return {
        isBackendReachable,
        isChecking,
        lastChecked,
        checkBackendConnectivity,
    };
}
