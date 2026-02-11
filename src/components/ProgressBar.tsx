
import React, { useEffect, useState } from 'react';
import { Plane } from 'lucide-react';

interface ProgressBarProps {
  progress: number;
  showPlane?: boolean;
  duration?: number;
  onComplete?: () => void;
}

const ProgressBar: React.FC<ProgressBarProps> = ({ 
  progress, 
  showPlane = true, 
  duration = 500,
  onComplete
}) => {
  const [audioLoaded, setAudioLoaded] = useState(false);
  const [audio, setAudio] = useState<HTMLAudioElement | null>(null);
  const [hasPlayedSound, setHasPlayedSound] = useState(false);

  useEffect(() => {
    // Create audio element for plane sound
    const audioElement = new Audio('/plane-takeoff.mp3');
    audioElement.preload = 'auto';
    setAudio(audioElement);

    // Event listener for when audio is ready to play
    audioElement.addEventListener('canplaythrough', () => {
      setAudioLoaded(true);
    });

    return () => {
      if (audioElement) {
        audioElement.pause();
        audioElement.currentTime = 0;
        audioElement.removeEventListener('canplaythrough', () => setAudioLoaded(true));
      }
    };
  }, []);

  useEffect(() => {
    // Play sound when progress starts and audio is loaded
    if (progress > 0 && progress < 10 && audioLoaded && audio && !hasPlayedSound) {
      try {
        const playPromise = audio.play();
        // Mark as played to prevent playing multiple times
        setHasPlayedSound(true);
        
        // Handle play promise rejection (happens on some browsers due to autoplay policy)
        if (playPromise !== undefined) {
          playPromise.catch(error => {
            console.log('Auto-play was prevented by browser:', error);
          });
        }
      } catch (e) {
        console.log('Audio play error:', e);
      }
    }

    // Call onComplete callback when progress reaches 100
    if (progress >= 100 && onComplete) {
      const timer = setTimeout(() => {
        onComplete();
      }, duration);
      
      return () => clearTimeout(timer);
    }
  }, [progress, audioLoaded, audio, onComplete, duration, hasPlayedSound]);

  return (
    <div className="w-full relative">
      <div className="h-2 bg-secondary rounded-full overflow-hidden">
        <div 
          className="h-full bg-primary rounded-full"
          style={{ 
            width: `${progress}%`, 
            transition: `width ${duration}ms ease-in-out` 
          }}
        ></div>
      </div>
      
      {showPlane && (
        <div 
          className="absolute top-0 transform -translate-y-1/2"
          style={{ 
            left: `${progress}%`, 
            transition: `left ${duration}ms ease-in-out`
          }}
        >
          <Plane 
            className="text-nepal-blue dark:text-blue-400 transform rotate-90" 
            size={24} 
            fill="currentColor"
          />
        </div>
      )}
    </div>
  );
};

export default ProgressBar;
