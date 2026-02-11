
import React from 'react';
import { Check } from 'lucide-react';
import { nepaliAirlines } from '../utils/flightData';

interface AirlineSelectorProps {
  selectedAirline: string | null;
  onSelectAirline: (airlineId: string | null) => void;
}

const AirlineSelector: React.FC<AirlineSelectorProps> = ({ 
  selectedAirline, 
  onSelectAirline 
}) => {
  return (
    <div className="w-full">
      <h3 className="font-medium text-sm mb-3 text-muted-foreground">Select Airline</h3>
      
      <div className="flex items-center gap-2 mb-3">
        <button
          onClick={() => onSelectAirline(null)}
          className={`
            px-3 py-1 text-xs rounded-full border transition-all
            ${selectedAirline === null 
              ? 'border-primary bg-primary text-primary-foreground' 
              : 'border-muted-foreground/20 bg-background text-muted-foreground'
            }
          `}
        >
          All Airlines
        </button>
      </div>
      
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {nepaliAirlines.map((airline) => (
          <button
            key={airline.id}
            onClick={() => onSelectAirline(airline.id)}
            className={`
              relative p-3 rounded-xl border transition-all flex flex-col items-center
              ${selectedAirline === airline.id 
                ? 'border-primary ring-2 ring-primary/20 bg-primary/5' 
                : 'border-border bg-card hover:bg-secondary/50'
              }
            `}
          >
            {selectedAirline === airline.id && (
              <span className="absolute top-2 right-2 text-primary">
                <Check size={16} />
              </span>
            )}
            
            <div className="w-10 h-10 bg-secondary rounded-full mb-2 flex items-center justify-center">
              {/* Placeholder for airline logo */}
              <span className="text-xs font-bold">{airline.code}</span>
            </div>
            
            <span className="text-xs font-medium">{airline.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default AirlineSelector;
