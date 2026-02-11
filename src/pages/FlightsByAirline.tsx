
import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Calendar } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatDate } from '../utils/flightData';
import FlightList from '../components/FlightList';
import FlightDetail from '../components/FlightDetail';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Flight } from '../types/flight'; // Import Flight type from types/flight.ts

const FlightsByAirline = () => {
  const { 
    flights, 
    loading, 
    selectedAirline, 
    selectedDateTab,
    selectedFlight,
    selectedOrigin,
    selectedDestination,
    setSelectedFlight,
    setSelectedDateTab,
  } = useApp();
  const { airlineId } = useParams<{ airlineId: string }>();
  const navigate = useNavigate();
  
  // Get all unique dates from flights data
  const availableDates = Object.keys(flights).sort();
  
  // Go back to home page (not airlines selection)
  const handleBack = () => {
    if (selectedFlight) {
      setSelectedFlight(null);
      return;
    }
    navigate('/');
  };
  
  // Check if there's necessary search data
  useEffect(() => {
    if (!selectedOrigin || !selectedDestination) {
      // If no origin/destination is selected, go back to home
      navigate('/');
    }
  }, [selectedOrigin, selectedDestination, navigate]);

  return (
    <div className="min-h-screen bg-background dark:bg-slate-900">
      <div className="max-w-2xl mx-auto px-4 py-6">
        {/* Header */}
        <header className="mb-6">
          <div className="flex items-center justify-between">
            <button
              onClick={handleBack}
              className="flex items-center gap-1 text-sm"
            >
              <ArrowLeft size={16} />
              <span>{selectedFlight ? 'Back to flights' : 'Back to home'}</span>
            </button>
          </div>
          
          {!selectedFlight && (
            <div className="mt-4">
              <h1 className="text-xl font-semibold">
                {selectedAirline ? `${selectedAirline.charAt(0).toUpperCase() + selectedAirline.slice(1)} Airlines Flights` : 'All Flights'}
              </h1>
              <p className="text-sm text-muted-foreground">
                {selectedOrigin && selectedDestination ? 
                  `${selectedOrigin.toUpperCase()} to ${selectedDestination.toUpperCase()}` : ''}
              </p>
            </div>
          )}
        </header>

        {/* Main content */}
        {!selectedFlight ? (
          <div>
            {/* Date selector tabs */}
            {availableDates.length > 0 && !loading && (
              <Tabs 
                defaultValue={selectedDateTab || availableDates[0]} 
                value={selectedDateTab || availableDates[0]}
                onValueChange={setSelectedDateTab}
                className="mb-6"
              >
                <TabsList className="w-full">
                  {availableDates.map(dateStr => (
                    <TabsTrigger 
                      key={dateStr} 
                      value={dateStr}
                      className="flex-1"
                    >
                      <div className="flex items-center gap-1">
                        <Calendar size={14} />
                        <span>{formatDate(dateStr)}</span>
                      </div>
                    </TabsTrigger>
                  ))}
                </TabsList>
                
                {availableDates.map(dateStr => (
                  <TabsContent key={dateStr} value={dateStr} className="mt-4 animate-fade-in">
                    {loading ? (
                      // Loading skeleton
                      <div className="space-y-4">
                        {[1, 2, 3].map(n => (
                          <div key={n} className="nepal-card p-4">
                            <div className="flex items-center gap-3 mb-4">
                              <Skeleton className="h-8 w-8 rounded-full" />
                              <div className="space-y-2">
                                <Skeleton className="h-4 w-32" />
                                <Skeleton className="h-3 w-20" />
                              </div>
                            </div>
                            <div className="flex justify-between items-center">
                              <Skeleton className="h-6 w-16" />
                              <Skeleton className="h-1 w-24" />
                              <Skeleton className="h-6 w-16" />
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      // Flight list for the selected date
                      <FlightList 
                        flights={(flights[dateStr] || []) as Flight[]}
                        onSelectFlight={(flight: Flight) => setSelectedFlight(flight)}
                      />
                    )}
                  </TabsContent>
                ))}
              </Tabs>
            )}
            
            {/* Loading state */}
            {loading && !availableDates.length && (
              <div className="space-y-4">
                {[1, 2, 3].map(n => (
                  <div key={n} className="nepal-card p-4">
                    <div className="flex items-center gap-3 mb-4">
                      <Skeleton className="h-8 w-8 rounded-full" />
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-3 w-20" />
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <Skeleton className="h-6 w-16" />
                      <Skeleton className="h-1 w-24" />
                      <Skeleton className="h-6 w-16" />
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            {/* No flights */}
            {!loading && (!availableDates.length || !flights[selectedDateTab]?.length) && (
              <div className="text-center py-12">
                <p className="text-muted-foreground mb-4">No flights found for this route</p>
                <Button onClick={() => navigate('/')}>Search again</Button>
              </div>
            )}
          </div>
        ) : (
          <FlightDetail 
            flight={selectedFlight as Flight}
            onBack={() => setSelectedFlight(null)}
          />
        )}
      </div>
    </div>
  );
};

export default FlightsByAirline;
