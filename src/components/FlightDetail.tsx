import React, { useEffect, useState } from 'react';
import { ArrowLeft, Clock, Plane } from 'lucide-react';
import { 
  Flight, 
  formatTime, 
  getStatusDisplay, 
  getRemainingFlightTime,
  formatRemainingTime
} from '../utils/flightData';
import { subscribeToFlightUpdates } from '../lib/supabase';
import NotificationToggle from './NotificationToggle';
import ProgressBar from './ProgressBar';
import { toast } from 'sonner';

interface FlightDetailProps {
  flight: Flight;
  onBack: () => void;
}

const FlightDetail: React.FC<FlightDetailProps> = ({ flight: initialFlight, onBack }) => {
  const [flight, setFlight] = useState<Flight>(initialFlight);
  const [remainingTime, setRemainingTime] = useState<number | null>(
    getRemainingFlightTime(initialFlight)
  );
  const [progress, setProgress] = useState(0);
  const [audio, setAudio] = useState<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Create audio element for announcement sound
    const audioElement = new Audio('/announcement.mp3');
    audioElement.preload = 'auto';
    setAudio(audioElement);

    try {
      audioElement.play().catch(e => console.log('Audio play error:', e));
    } catch (e) {
      console.log('Audio play error:', e);
    }

    return () => {
      if (audioElement) {
        audioElement.pause();
        audioElement.currentTime = 0;
      }
    };
  }, []);

  useEffect(() => {
    // Initialize progress animation
    let animationProgress = 0;
    const interval = setInterval(() => {
      animationProgress += 1;
      setProgress(animationProgress);
      
      if (animationProgress >= 100) {
        clearInterval(interval);
      }
    }, 20);

    return () => clearInterval(interval);
  }, []);

  // Subscribe to real-time flight updates
  useEffect(() => {
    // Subscribe to flight updates from Supabase
    const unsubscribe = subscribeToFlightUpdates(flight.id, (update) => {
      setFlight(prevFlight => {
        const updatedFlight = { ...prevFlight };
        
        // Update flight properties based on received updates
        if (update.status) {
          updatedFlight.status = update.status as any;
          
          // Notify user about status changes
          if (update.status !== prevFlight.status) {
            toast.info(`Flight ${prevFlight.flightNumber} status changed to ${getStatusDisplay(updatedFlight)}`);
          }
        }
        
        if (update.delay_minutes !== undefined) {
          updatedFlight.delayMinutes = update.delay_minutes;
          
          if (update.delay_minutes > 0 && update.delay_minutes !== prevFlight.delayMinutes) {
            toast.warning(`Flight ${prevFlight.flightNumber} delayed by ${update.delay_minutes} minutes`);
          }
        }
        
        if (update.actual_departure) {
          updatedFlight.actualDeparture = update.actual_departure;
          
          if (!prevFlight.actualDeparture) {
            toast.info(`Flight ${prevFlight.flightNumber} has departed`);
          }
        }
        
        if (update.actual_arrival) {
          updatedFlight.actualArrival = update.actual_arrival;
          
          if (!prevFlight.actualArrival) {
            toast.success(`Flight ${prevFlight.flightNumber} has landed`);
          }
        }
        
        return updatedFlight;
      });
    });

    // Update remaining time for departed flights
    let remainingTimeInterval: NodeJS.Timeout | null = null;
    if (flight.status === 'departed') {
      remainingTimeInterval = setInterval(() => {
        setRemainingTime(getRemainingFlightTime(flight));
      }, 60000); // Update every minute
    }

    return () => {
      unsubscribe();
      if (remainingTimeInterval) {
        clearInterval(remainingTimeInterval);
      }
    };
  }, [flight.id, flight.flightNumber, flight.status]);

  // Calculate flight status progress percentage
  const getFlightProgress = (): number => {
    if (flight.status === 'scheduled' || flight.status === 'delayed') {
      return 0;
    }
    
    if (flight.status === 'landed') {
      return 100;
    }
    
    if (flight.status === 'departed' && flight.actualDeparture) {
      const departureTime = new Date(flight.actualDeparture).getTime();
      const arrivalTime = new Date(flight.scheduledArrival).getTime();
      const currentTime = new Date().getTime();
      
      // Calculate progress as percentage between departure and arrival
      const totalDuration = arrivalTime - departureTime;
      const timeElapsed = currentTime - departureTime;
      
      const progressPercentage = Math.min(
        Math.max((timeElapsed / totalDuration) * 100, 0),
        100
      );
      
      return Math.round(progressPercentage);
    }
    
    return 0;
  };

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={onBack}
          className="flex items-center gap-1 text-sm"
        >
          <ArrowLeft size={16} />
          <span>Back to flights</span>
        </button>
        
        <NotificationToggle 
          flightId={flight.id}
          flightNumber={flight.flightNumber}
        />
      </div>

      {/* Flight header with airline info */}
      <div className="nepal-card p-4 mb-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 bg-secondary rounded-full flex items-center justify-center">
            <span className="font-bold text-sm">{flight.airline.code}</span>
          </div>
          <div>
            <h2 className="font-semibold text-lg">{flight.airline.name}</h2>
            <p className="text-sm">{flight.flightNumber}</p>
          </div>
        </div>
        
        <div className="border-t border-border mt-3 pt-3">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Aircraft</p>
              <p className="font-medium">{flight.aircraft || 'ATR 72'}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Status</p>
              <p 
                className={`
                  font-medium
                  ${flight.status === 'scheduled' && 'text-green-600 dark:text-green-400'}
                  ${flight.status === 'delayed' && 'text-amber-600 dark:text-amber-400'}
                  ${flight.status === 'departed' && 'text-blue-600 dark:text-blue-400'}
                  ${flight.status === 'landed' && 'text-green-600 dark:text-green-400'}
                `}
              >
                {getStatusDisplay(flight)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Route visualization with progress */}
      <div className="nepal-card p-4 mb-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
          <div className="text-center mb-4 sm:mb-0">
            <p className="text-2xl font-bold">{flight.origin.code}</p>
            <p className="text-sm">{flight.origin.city}</p>
          </div>
          
          <div className="flex-1 mx-4 flex items-center justify-center order-last sm:order-none my-4 sm:my-0">
            <div className="w-full">
              <ProgressBar progress={getFlightProgress()} />
            </div>
          </div>
          
          <div className="text-center">
            <p className="text-2xl font-bold">{flight.destination.code}</p>
            <p className="text-sm">{flight.destination.city}</p>
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-6">
          <div>
            <p className="text-xs text-muted-foreground mb-1">DEPARTURE</p>
            <div className="flex items-baseline gap-2">
              <p className="text-lg font-semibold">
                {formatTime(flight.scheduledDeparture)}
              </p>
              {flight.status === 'delayed' && flight.delayMinutes && (
                <span className="text-xs font-medium text-amber-600 dark:text-amber-400">
                  +{flight.delayMinutes}m
                </span>
              )}
            </div>
            {flight.actualDeparture && (
              <p className="text-sm text-muted-foreground">
                Actual: {formatTime(flight.actualDeparture)}
              </p>
            )}
            <p className="text-sm mt-2">
              {flight.origin.name}
              {flight.terminal && `, Terminal ${flight.terminal}`}
              {flight.gate && `, Gate ${flight.gate}`}
            </p>
          </div>
          
          <div>
            <p className="text-xs text-muted-foreground mb-1">ARRIVAL</p>
            <p className="text-lg font-semibold">
              {formatTime(flight.scheduledArrival)}
            </p>
            {flight.actualArrival && (
              <p className="text-sm text-muted-foreground">
                Actual: {formatTime(flight.actualArrival)}
              </p>
            )}
            <p className="text-sm mt-2">{flight.destination.name}</p>
          </div>
        </div>
        
        {/* Remaining time for departed flights */}
        {flight.status === 'departed' && remainingTime !== null && (
          <div className="mt-6 pt-4 border-t border-border">
            <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
              <Clock size={16} />
              <p className="font-medium">
                {remainingTime > 0 
                  ? `Arriving in ${formatRemainingTime(remainingTime)}` 
                  : 'Arriving soon'
                }
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Flight status timeline */}
      <div className="nepal-card p-4">
        <h3 className="font-semibold mb-4">Flight Status</h3>
        
        <div className="relative">
          <div className="absolute top-0 bottom-0 left-3 w-0.5 bg-secondary"></div>
          
          <div className="space-y-6">
            <div className="flex gap-4 relative">
              <div className={`
                w-6 h-6 rounded-full flex items-center justify-center z-10
                ${flight.status === 'scheduled' || flight.status === 'delayed' || flight.status === 'departed' || flight.status === 'landed'
                  ? 'bg-green-500 text-white'
                  : 'border-2 border-muted-foreground bg-background'
                }
              `}>
                {(flight.status === 'scheduled' || flight.status === 'delayed' || flight.status === 'departed' || flight.status === 'landed') && (
                  <div className="w-2 h-2 bg-white rounded-full"></div>
                )}
              </div>
              <div>
                <p className="font-medium">Scheduled</p>
                <p className="text-sm text-muted-foreground">Departure at {formatTime(flight.scheduledDeparture)}</p>
                {flight.status === 'delayed' && flight.delayMinutes && (
                  <p className="text-xs text-amber-600 dark:text-amber-400 mt-1">
                    Delayed by {flight.delayMinutes} minutes
                  </p>
                )}
              </div>
            </div>
            
            <div className="flex gap-4 relative">
              <div className={`
                w-6 h-6 rounded-full flex items-center justify-center z-10
                ${flight.status === 'departed' || flight.status === 'landed'
                  ? 'bg-blue-500 text-white'
                  : 'border-2 border-muted-foreground bg-background'
                }
              `}>
                {(flight.status === 'departed' || flight.status === 'landed') && (
                  <div className="w-2 h-2 bg-white rounded-full"></div>
                )}
              </div>
              <div>
                <p className="font-medium">Departed</p>
                {flight.actualDeparture ? (
                  <p className="text-sm text-muted-foreground">
                    Left at {formatTime(flight.actualDeparture)}
                  </p>
                ) : (
                  <p className="text-sm text-muted-foreground">Not yet departed</p>
                )}
              </div>
            </div>
            
            <div className="flex gap-4 relative">
              <div className={`
                w-6 h-6 rounded-full flex items-center justify-center z-10
                ${flight.status === 'landed'
                  ? 'bg-green-500 text-white'
                  : 'border-2 border-muted-foreground bg-background'
                }
              `}>
                {flight.status === 'landed' && (
                  <div className="w-2 h-2 bg-white rounded-full"></div>
                )}
              </div>
              <div>
                <p className="font-medium">Landed</p>
                {flight.actualArrival ? (
                  <p className="text-sm text-muted-foreground">
                    Arrived at {formatTime(flight.actualArrival)}
                  </p>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    {flight.status === 'departed' && remainingTime 
                      ? `Estimated arrival in ${formatRemainingTime(remainingTime)}`
                      : 'Not yet landed'
                    }
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FlightDetail;
