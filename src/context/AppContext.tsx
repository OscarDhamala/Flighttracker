
import React, { createContext, useContext, useState } from 'react';
import { Flight } from '../types/flight';
import { toast } from 'sonner';
import { fetchRealFlightData, fetchFlightsForDateRange } from '../utils/aviationApi';
import { generateMockFlights } from '../utils/flightData';

interface AppContextType {
  loading: boolean;
  flights: Record<string, Flight[]>;
  selectedOrigin: string | null;
  selectedDestination: string | null;
  selectedDate: Date | null;
  selectedAirline: string | null;
  selectedFlight: Flight | null;
  searched: boolean;
  selectedDateTab: string;
  setSelectedOrigin: (origin: string | null) => void;
  setSelectedDestination: (destination: string | null) => void;
  setSelectedDate: (date: Date | null) => void;
  setSelectedAirline: (airline: string | null) => void;
  setSelectedFlight: (flight: Flight | null) => void;
  setSelectedDateTab: (date: string) => void;
  searchFlights: (origin: string, destination: string, date: Date) => Promise<void>;
  filterByAirline: (airlineId: string | null) => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [loading, setLoading] = useState(false);
  const [flights, setFlights] = useState<Record<string, Flight[]>>({});
  const [selectedOrigin, setSelectedOrigin] = useState<string | null>(null);
  const [selectedDestination, setSelectedDestination] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedAirline, setSelectedAirline] = useState<string | null>(null);
  const [selectedFlight, setSelectedFlight] = useState<Flight | null>(null);
  const [searched, setSearched] = useState(false);
  const [selectedDateTab, setSelectedDateTab] = useState<string>('');

  // Search for flights with 3-day view
  const searchFlights = async (origin: string, destination: string, date: Date) => {
    setLoading(true);
    setSelectedOrigin(origin);
    setSelectedDestination(destination);
    setSelectedDate(date);
    setSelectedAirline(null);
    setSelectedFlight(null);
    setSearched(true);

    try {
      // Fetch flights for 3 days
      const flightsData = await fetchFlightsForDateRange(origin, destination, null, date);
      
      // If no data is returned for any date, fallback to mock data
      const hasFlights = Object.values(flightsData).some(flights => flights.length > 0);
      
      if (!hasFlights) {
        toast.info('No real flight data available. Showing mock data instead.');
        // Fallback to mock data for demo purposes
        const { generateMockFlights } = await import('../utils/flightData');
        
        // Create mock data for 3 days
        const mockData: Record<string, Flight[]> = {};
        for (let i = 0; i < 3; i++) {
          const currentDate = new Date(date);
          currentDate.setDate(currentDate.getDate() + i);
          const dateString = currentDate.toISOString().split('T')[0];
          
          mockData[dateString] = generateMockFlights(origin, destination);
        }
        
        setFlights(mockData);
      } else {
        setFlights(flightsData);
      }
      
      // Set the selected date tab to the first date
      const firstDate = Object.keys(flightsData)[0];
      setSelectedDateTab(firstDate);
    } catch (error) {
      console.error('Error searching flights:', error);
      toast.error('Failed to fetch flight data');
      
      // Fallback to mock data
      const { generateMockFlights } = await import('../utils/flightData');
      
      // Create mock data for 3 days
      const mockData: Record<string, Flight[]> = {};
      for (let i = 0; i < 3; i++) {
        const currentDate = new Date(date);
        currentDate.setDate(currentDate.getDate() + i);
        const dateString = currentDate.toISOString().split('T')[0];
        
        mockData[dateString] = generateMockFlights(origin, destination);
      }
      
      setFlights(mockData);
      setSelectedDateTab(Object.keys(mockData)[0]);
    } finally {
      setLoading(false);
    }
  };

  // Filter flights by airline
  const filterByAirline = async (airlineId: string | null) => {
    setSelectedAirline(airlineId);
    
    if (!selectedOrigin || !selectedDestination || !selectedDate) {
      return;
    }

    setLoading(true);
    
    try {
      if (airlineId) {
        // Get airline code from the selected airline ID
        const { nepaliAirlines } = await import('../utils/flightData');
        const selectedAirlineObj = nepaliAirlines.find(a => a.id === airlineId);
        const airlineCode = selectedAirlineObj?.code;
        
        // Fetch flights for the specific airline for 3 days
        const flightsData = await fetchFlightsForDateRange(
          selectedOrigin,
          selectedDestination,
          airlineCode,
          selectedDate
        );
        
        // Check if we got any flights
        const hasFlights = Object.values(flightsData).some(flights => flights.length > 0);
        
        if (!hasFlights) {
          // Fallback to mock data
          const { generateMockFlights } = await import('../utils/flightData');
          
          // Create mock data for 3 days
          const mockData: Record<string, Flight[]> = {};
          for (let i = 0; i < 3; i++) {
            const currentDate = new Date(selectedDate);
            currentDate.setDate(currentDate.getDate() + i);
            const dateString = currentDate.toISOString().split('T')[0];
            
            mockData[dateString] = generateMockFlights(
              selectedOrigin, 
              selectedDestination, 
              airlineId
            );
          }
          
          setFlights(mockData);
        } else {
          setFlights(flightsData);
        }
      } else {
        // No airline filter, fetch all flights
        const flightsData = await fetchFlightsForDateRange(
          selectedOrigin,
          selectedDestination,
          undefined,
          selectedDate
        );
        
        // Check if we got any flights
        const hasFlights = Object.values(flightsData).some(flights => flights.length > 0);
        
        if (!hasFlights) {
          // Fallback to mock data
          const { generateMockFlights } = await import('../utils/flightData');
          
          // Create mock data for 3 days
          const mockData: Record<string, Flight[]> = {};
          for (let i = 0; i < 3; i++) {
            const currentDate = new Date(selectedDate);
            currentDate.setDate(currentDate.getDate() + i);
            const dateString = currentDate.toISOString().split('T')[0];
            
            mockData[dateString] = generateMockFlights(selectedOrigin, selectedDestination);
          }
          
          setFlights(mockData);
        } else {
          setFlights(flightsData);
        }
      }
    } catch (error) {
      console.error('Error filtering flights by airline:', error);
      toast.error('Failed to filter flights');
      
      // Fallback to mock data
      const { generateMockFlights } = await import('../utils/flightData');
      
      // Create mock data for 3 days
      const mockData: Record<string, Flight[]> = {};
      for (let i = 0; i < 3; i++) {
        const currentDate = new Date(selectedDate);
        currentDate.setDate(currentDate.getDate() + i);
        const dateString = currentDate.toISOString().split('T')[0];
        
        mockData[dateString] = generateMockFlights(
          selectedOrigin, 
          selectedDestination, 
          airlineId
        );
      }
      
      setFlights(mockData);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppContext.Provider
      value={{
        loading,
        flights,
        selectedOrigin,
        selectedDestination,
        selectedDate,
        selectedAirline,
        selectedFlight,
        searched,
        selectedDateTab,
        setSelectedOrigin,
        setSelectedDestination,
        setSelectedDate,
        setSelectedAirline,
        setSelectedFlight,
        setSelectedDateTab,
        searchFlights,
        filterByAirline
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = (): AppContextType => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
