
import React, { useEffect, useState } from 'react';
import { Plane } from 'lucide-react';
import ProgressBar from './ProgressBar';

interface SplashScreenProps {
  onComplete: () => void;
}

const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Simulate loading progress with airplane takeoff sound
    const interval = setInterval(() => {
      setProgress(prev => {
        const newProgress = prev + 2;
        if (newProgress >= 100) {
          clearInterval(interval);
          return 100;
        }
        return newProgress;
      });
    }, 50);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center bg-background dark:bg-slate-900 z-50 animate-fade-in">
      <div className="w-32 h-32 flex items-center justify-center mb-6 bg-white dark:bg-slate-800 rounded-full shadow-lg animate-pulse-glow">
        <span className="font-bold text-2xl bg-clip-text text-transparent bg-gradient-to-r from-nepal-blue to-nepal-red">
          OD Studios
        </span>
      </div>

      <h1 className="text-3xl font-bold mb-1 text-nepal-blue dark:text-blue-400">
        Nepal Flight Tracker
      </h1>
      
      <p className="text-muted-foreground mb-8 text-sm">
        Your one stop flight tracker
      </p>
      
      <div className="w-64 mb-12">
        <ProgressBar 
          progress={progress} 
          showPlane={true}
          onComplete={onComplete}
          duration={300}
        />
      </div>

      <div className="absolute bottom-8 text-xs text-muted-foreground">
        Loading flight data...
      </div>
    </div>
  );
};

export default SplashScreen;
