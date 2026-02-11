import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plane } from 'lucide-react';
import { toast } from 'sonner';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';

const Auth = () => {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const navigate = useNavigate();
  const { signInWithPhone, verifyOtp } = useAuth();

  const formatPhoneNumber = (value: string) => {
    // Remove all non-digit characters
    const digits = value.replace(/\D/g, '');
    
    // Always keep the +977 prefix
    if (digits.startsWith('977')) {
      return `+${digits}`;
    } else {
      return `+977${digits}`;
    }
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPhoneNumber(e.target.value);
    setPhoneNumber(formatted);
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!phoneNumber || phoneNumber.length < 13) {
      toast.error('Please enter a valid Nepali phone number');
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      const result = await signInWithPhone(phoneNumber);
      if (result.success) {
        setOtpSent(true);
        toast.success('OTP sent to your phone');
      } else {
        toast.error(result.error || 'Failed to send OTP');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!otp || otp.length < 6) {
      toast.error('Please enter a valid OTP');
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      const result = await verifyOtp(phoneNumber, otp);
      if (result.success) {
        navigate('/');
        toast.success('Successfully signed in');
      } else {
        toast.error(result.error || 'Invalid OTP');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background dark:bg-slate-900 p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <div className="w-16 h-16 flex items-center justify-center mx-auto mb-4 bg-white dark:bg-slate-800 rounded-full shadow-lg">
            <Plane className="h-8 w-8 text-nepal-red" />
          </div>
          <h1 className="text-2xl font-bold text-nepal-blue dark:text-blue-400">
            Nepal Flight Tracker
          </h1>
          <p className="text-muted-foreground text-sm">
            Track all your flights in one place
          </p>
        </div>

        {!otpSent ? (
          <Card>
            <CardHeader>
              <CardTitle>Sign In</CardTitle>
              <CardDescription>
                Enter your Nepali phone number to receive an OTP
              </CardDescription>
            </CardHeader>
            <form onSubmit={handleSendOtp}>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="phone">Nepali Phone Number</Label>
                  <Input 
                    id="phone" 
                    type="tel" 
                    value={phoneNumber}
                    onChange={handlePhoneChange}
                    placeholder="+977 98XXXXXXXX" 
                    required 
                  />
                  <p className="text-xs text-muted-foreground">Enter your 10-digit phone number with +977 prefix</p>
                </div>
              </CardContent>
              <CardFooter>
                <Button 
                  className="w-full" 
                  type="submit"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Sending OTP...' : 'Send OTP'}
                </Button>
              </CardFooter>
            </form>
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>Verify OTP</CardTitle>
              <CardDescription>
                Enter the 6-digit code sent to {phoneNumber}
              </CardDescription>
            </CardHeader>
            <form onSubmit={handleVerifyOtp}>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="otp">OTP Code</Label>
                  <div className="flex justify-center">
                    <InputOTP 
                      maxLength={6}
                      value={otp}
                      onChange={(value) => setOtp(value)}
                    >
                      <InputOTPGroup>
                        <InputOTPSlot index={0} />
                        <InputOTPSlot index={1} />
                        <InputOTPSlot index={2} />
                        <InputOTPSlot index={3} />
                        <InputOTPSlot index={4} />
                        <InputOTPSlot index={5} />
                      </InputOTPGroup>
                    </InputOTP>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="flex flex-col space-y-2">
                <Button 
                  className="w-full" 
                  type="submit"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Verifying...' : 'Verify OTP'}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setOtpSent(false)}
                >
                  Change Phone Number
                </Button>
              </CardFooter>
            </form>
          </Card>
        )}

        <div className="mt-6 text-center">
          <button 
            onClick={() => navigate('/')}
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            Continue without signing in
          </button>
        </div>
      </div>
    </div>
  );
};

export default Auth;
