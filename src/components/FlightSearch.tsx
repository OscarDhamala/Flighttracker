
import React, { useState } from 'react';
import { Calendar, Plane } from 'lucide-react';
import { nepaliAirports } from '../utils/flightData';

interface FlightSearchProps {
  onSearch: (origin: string, destination: string, date: Date) => void;
}

const FlightSearch: React.FC<FlightSearchProps> = ({ onSearch }) => {
  const [origin, setOrigin] = useState<string>('');
  const [destination, setDestination] = useState<string>('');
  const [date, setDate] = useState<Date>(new Date());

  const handleSearch = () => {
    if (origin && destination) {
      onSearch(origin, destination, date);
    }
  };

  const handleSwapLocations = () => {
    setOrigin(destination);
    setDestination(origin);
  };

  // Get date options for today and next 2 days
  const getDateOptions = () => {
    const options = [];
    for (let i = 0; i < 3; i++) {
      const date = new Date();
      date.setDate(date.getDate() + i);
      
      const formattedDate = date.toISOString().split('T')[0];
      const displayDate = new Intl.DateTimeFormat('en-US', { 
        month: 'short', 
        day: 'numeric',
        weekday: 'short'
      }).format(date);
      
      options.push(
        <option key={i} value={formattedDate}>{displayDate}</option>
      );
    }
    return options;
  };

  return (
    <div className="w-full glass-card p-4 sm:p-6">
      <h2 className="text-lg font-semibold mb-4">Search Flights</h2>
      
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Origin Selection */}
          <div className="space-y-2">
            <label htmlFor="origin" className="text-sm font-medium">
              From
            </label>
            <select
              id="origin"
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
              className="w-full p-2 rounded-md border border-border bg-background"
              required
            >
              <option value="">Select Origin</option>
              {nepaliAirports.map((airport) => (
                <option key={airport.id} value={airport.id}>
                  {airport.city} ({airport.code}) - {airport.name}
                </option>
              ))}
            </select>
          </div>

          {/* Destination Selection */}
          <div className="space-y-2">
            <label htmlFor="destination" className="text-sm font-medium">
              To
            </label>
            <select
              id="destination"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="w-full p-2 rounded-md border border-border bg-background"
              required
            >
              <option value="">Select Destination</option>
              {nepaliAirports.map((airport) => (
                <option key={airport.id} value={airport.id} disabled={airport.id === origin}>
                  {airport.city} ({airport.code}) - {airport.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Swap button */}
        <div className="flex justify-center -my-2">
          <button 
            onClick={handleSwapLocations}
            disabled={!origin && !destination}
            className="p-2 bg-secondary dark:bg-slate-800 rounded-full hover:bg-secondary/80 transition-colors disabled:opacity-50"
          >
            <Plane className="h-4 w-4 rotate-90" />
          </button>
        </div>

        {/* Date Selection - for 3 days */}
        <div className="space-y-2">
          <label htmlFor="date" className="text-sm font-medium">
            Date (Next 3 Days)
          </label>
          <div className="relative">
            <select
              id="date"
              value={date.toISOString().split('T')[0]}
              onChange={(e) => setDate(new Date(e.target.value))}
              className="w-full p-2 rounded-md border border-border bg-background appearance-none"
            >
              {getDateOptions()}
            </select>
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </div>
          </div>
        </div>

        {/* Search button */}
        <button
          onClick={handleSearch}
          disabled={!origin || !destination}
          className="w-full py-3 px-4 rounded-md bg-primary text-primary-foreground font-medium 
                    hover:bg-primary/90 transition-colors disabled:opacity-50 mt-2"
        >
          Search Flights
        </button>
      </div>
    </div>
  );
};

export default FlightSearch;
