
import React, { useEffect, useState } from 'react';
import { Bell, BellOff } from 'lucide-react';
import { toast } from 'sonner';
import { useNotification } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';

interface NotificationToggleProps {
  flightId: string;
  flightNumber: string;
  isNotifying?: boolean;
}

const NotificationToggle: React.FC<NotificationToggleProps> = ({ 
  flightId, 
  flightNumber, 
  isNotifying = false 
}) => {
  const [notifying, setNotifying] = useState(isNotifying);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [loginDialogOpen, setLoginDialogOpen] = useState(false);
  const { registerFlightNotification, unregisterFlightNotification, checkFlightNotificationStatus } = useNotification();
  const { user } = useAuth();
  const navigate = useNavigate();
  
  // Check notification status when component mounts
  useEffect(() => {
    const checkStatus = async () => {
      const status = await checkFlightNotificationStatus(flightId);
      setNotifying(status);
    };
    
    checkStatus();
  }, [flightId]);

  const handleToggle = () => {
    if (!user) {
      setLoginDialogOpen(true);
      return;
    }
    
    if (!notifying) {
      setDialogOpen(true);
    } else {
      handleDisableNotifications();
    }
  };

  const handleEnableNotifications = async () => {
    const success = await registerFlightNotification(flightId, flightNumber);
    if (success) {
      setNotifying(true);
    }
    setDialogOpen(false);
  };

  const handleDisableNotifications = async () => {
    const success = await unregisterFlightNotification(flightId, flightNumber);
    if (success) {
      setNotifying(false);
    }
  };

  const handleLogin = () => {
    setLoginDialogOpen(false);
    navigate('/auth');
  };

  return (
    <>
      <button
        onClick={handleToggle}
        className="p-2 rounded-full hover:bg-secondary dark:hover:bg-slate-700 transition-colors"
        aria-label={notifying ? "Disable notifications" : "Enable notifications"}
      >
        {notifying ? (
          <Bell className="h-5 w-5 text-primary" fill="currentColor" />
        ) : (
          <BellOff className="h-5 w-5" />
        )}
      </button>

      {/* Notification confirmation dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Enable notifications?</DialogTitle>
            <DialogDescription>
              You'll receive alerts about flight {flightNumber} for:
              <br />• 45 minutes before departure
              <br />• Schedule changes
              <br />• Departure
              <br />• Landing
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Let it be
            </Button>
            <Button onClick={handleEnableNotifications}>
              Yes, notify me
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Login prompt dialog */}
      <Dialog open={loginDialogOpen} onOpenChange={setLoginDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Sign in required</DialogTitle>
            <DialogDescription>
              Please sign in to receive notifications for flight {flightNumber}.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setLoginDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleLogin}>
              Sign in
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default NotificationToggle;
