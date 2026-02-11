
import React, { createContext, useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { toast } from 'sonner';

interface NotificationContextType {
  requestNotificationPermission: () => Promise<boolean>;
  hasNotificationPermission: boolean;
  registerFlightNotification: (flightId: string, flightNumber: string) => Promise<boolean>;
  unregisterFlightNotification: (flightId: string, flightNumber: string) => Promise<boolean>;
  checkFlightNotificationStatus: (flightId: string) => Promise<boolean>;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

// Simple local storage key for tracking notifications
const NOTIFICATION_STORAGE_KEY = 'nepal-flight-tracker-notifications';

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [hasPermission, setHasPermission] = useState(false);
  const [notifiedFlights, setNotifiedFlights] = useState<Record<string, boolean>>({});
  const { user } = useAuth();
  
  // Check notification permission and load saved notifications on mount
  useEffect(() => {
    if (typeof Notification !== 'undefined') {
      setHasPermission(Notification.permission === 'granted');
    }
    
    // Load previously registered notifications from localStorage
    try {
      const savedNotifications = localStorage.getItem(NOTIFICATION_STORAGE_KEY);
      if (savedNotifications) {
        setNotifiedFlights(JSON.parse(savedNotifications));
      }
    } catch (error) {
      console.error('Error loading notifications from localStorage:', error);
    }
  }, []);
  
  // Save notifications to localStorage when changed
  useEffect(() => {
    try {
      localStorage.setItem(NOTIFICATION_STORAGE_KEY, JSON.stringify(notifiedFlights));
    } catch (error) {
      console.error('Error saving notifications to localStorage:', error);
    }
  }, [notifiedFlights]);

  // Request notification permission
  const requestNotificationPermission = async () => {
    if (typeof Notification === 'undefined') {
      console.error('Notifications are not supported in this browser');
      return false;
    }

    if (Notification.permission === 'granted') {
      setHasPermission(true);
      return true;
    }

    if (Notification.permission !== 'denied') {
      const permission = await Notification.requestPermission();
      const granted = permission === 'granted';
      setHasPermission(granted);
      return granted;
    }

    console.error('Notification permission was denied');
    return false;
  };

  // Register for flight notifications
  const registerFlightNotification = async (flightId: string, flightNumber: string) => {
    // Request permission if we don't have it yet
    if (!hasPermission) {
      const granted = await requestNotificationPermission();
      if (!granted) return false;
    }

    // Schedule notifications for this flight
    setNotifiedFlights(prev => ({
      ...prev,
      [flightId]: true
    }));

    // Show confirmation notification
    showNotification(
      'Flight Notifications Enabled',
      `You will receive updates for flight ${flightNumber}`
    );

    return true;
  };

  // Unregister from flight notifications
  const unregisterFlightNotification = async (flightId: string, flightNumber: string) => {
    setNotifiedFlights(prev => {
      const updated = { ...prev };
      delete updated[flightId];
      return updated;
    });

    return true;
  };

  // Check if user is registered for flight notifications
  const checkFlightNotificationStatus = async (flightId: string): Promise<boolean> => {
    return !!notifiedFlights[flightId];
  };
  
  // Helper function to show notifications
  const showNotification = (title: string, body: string) => {
    if (hasPermission && typeof Notification !== 'undefined') {
      new Notification(title, {
        body,
        icon: '/favicon.ico'
      });
    }
  };

  return (
    <NotificationContext.Provider
      value={{
        requestNotificationPermission,
        hasNotificationPermission: hasPermission,
        registerFlightNotification,
        unregisterFlightNotification,
        checkFlightNotificationStatus,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotification = (): NotificationContextType => {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
};
