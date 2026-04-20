import { useState, useEffect } from 'react';
import NetInfo from '@react-native-community/netinfo';

export const useNetwork = () => {
    const [isOnline, setIsOnline] = useState(true);

    useEffect(() => {
        const unsub = NetInfo.addEventListener((state) => {
            setIsOnline(!!state.isConnected && !!state.isInternetReachable);
        });
        return () => unsub();
    }, []);

    return { isOnline };
};