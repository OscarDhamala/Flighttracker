
import React from 'react';
import { ArrowRight } from 'lucide-react';
import { Flight, formatTime, getStatusDisplay } from '../utils/flightData';
import NotificationToggle from './NotificationToggle';

interface FlightListProps {
  flights: Flight[];
  onSelectFlight: (flight: Flight) => void;
}

const FlightList: React.FC<FlightListProps> = ({ flights, onSelectFlight }) => {
  if (flights.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">No flights found for this route today</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <h2 className="text-lg font-semibold">Available Flights</h2>
      
      {flights.map((flight) => (
        <div 
          key={flight.id}
          onClick={() => onSelectFlight(flight)}
          className="nepal-card p-4 hover:shadow-md transition-all cursor-pointer"
        >
          <div className="flex justify-between items-start mb-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-secondary rounded-full flex items-center justify-center">
                <span className="font-bold text-xs">{flight.airline.code}</span>
              </div>
              <div>
                <span className="text-sm font-medium">{flight.airline.name}</span>
                <p className="text-xs text-muted-foreground">{flight.flightNumber}</p>
              </div>
            </div>
            
            <div className="flex items-center">
              <NotificationToggle 
                flightId={flight.id} 
                flightNumber={flight.flightNumber} 
              />
            </div>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="text-center">
              <p className="text-lg font-bold">{flight.origin.code}</p>
              <p className="text-sm">{formatTime(flight.scheduledDeparture)}</p>
              <p className="text-xs text-muted-foreground">{flight.origin.city}</p>
            </div>
            
            <div className="flex-1 mx-2 flex items-center justify-center">
              <div className="w-full relative">
                <div className="h-[1px] w-full bg-muted-foreground/30 absolute top-1/2"></div>
                <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-background dark:bg-slate-900 px-2">
                  <ArrowRight size={16} className="text-muted-foreground" />
                </div>
              </div>
            </div>
            
            <div className="text-center">
              <p className="text-lg font-bold">{flight.destination.code}</p>
              <p className="text-sm">{formatTime(flight.scheduledArrival)}</p>
              <p className="text-xs text-muted-foreground">{flight.destination.city}</p>
            </div>
          </div>
          
          <div className="mt-3 pt-3 border-t border-border flex justify-between items-center">
            <div>
              <span 
                className={`
                  text-xs font-medium px-2 py-1 rounded-full
                  ${flight.status === 'scheduled' && 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'}
                  ${flight.status === 'delayed' && 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'}
                  ${flight.status === 'departed' && 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'}
                  ${flight.status === 'landed' && 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'}
                `}
              >
                {getStatusDisplay(flight)}
              </span>
            </div>
            
            <div className="text-xs text-muted-foreground">
              {flight.terminal && `Terminal ${flight.terminal}`}
              {flight.gate && ` • Gate ${flight.gate}`}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default FlightList;
