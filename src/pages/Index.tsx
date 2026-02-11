
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import SplashScreen from '../components/SplashScreen';
import ThemeToggle from '../components/ThemeToggle';
import FlightSearch from '../components/FlightSearch';
import AirlineSelector from '../components/AirlineSelector';
import { useApp } from '../context/AppContext';
import { Flight } from '../types/flight';
import { Button } from '@/components/ui/button';
import { Plane, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Index = () => {
  const [loading, setLoading] = useState(false); // No more loading screen
  const navigate = useNavigate();
  const { 
    searched,
    searchFlights,
    selectedAirline,
    filterByAirline
  } = useApp();
  const { user } = useAuth();

  // Handle search for flights
  const handleSearch = (origin: string, destination: string, date: Date) => {
    searchFlights(origin, destination, date);
  };

  // Handle airline selection
  const handleSelectAirline = (airlineId: string | null) => {
    filterByAirline(airlineId);
    // Navigate to flights by airline page
    navigate(`/flights/${airlineId || 'all'}`);
  };

  return (
    <div className="min-h-screen bg-background dark:bg-slate-900">
      <div className="max-w-2xl mx-auto px-4 py-6">
        {/* Header */}
        <header className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Plane className="h-6 w-6 text-nepal-red" />
            <h1 className="text-xl font-bold">
              Nepal Flight Tracker
            </h1>
          </div>
          <div className="flex items-center gap-3">
            {user ? (
              <Button 
                variant="outline" 
                size="sm" 
                className="flex items-center gap-2"
                onClick={() => navigate('/auth')}
              >
                <User size={16} />
                {user.phone ? user.phone : 'My Account'}
              </Button>
            ) : (
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => navigate('/auth')}
              >
                Sign In
              </Button>
            )}
            <ThemeToggle />
          </div>
        </header>

        {/* Main content */}
        <div className="space-y-6">
          <FlightSearch onSearch={handleSearch} />
          
          {searched && (
            <>
              {/* Show airline selector only after search */}
              <div className="pt-4">
                <AirlineSelector 
                  selectedAirline={selectedAirline}
                  onSelectAirline={handleSelectAirline}
                />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Index;
