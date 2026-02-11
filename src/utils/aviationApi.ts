
import { Flight, AviationStackFlight, AviationStackResponse } from '../types/flight';
import { nepaliAirlines } from './flightData';
import { supabase } from '../integrations/supabase/client';

const AVIATION_STACK_API_KEY = 'e45afaf521dbd2532474664b83b59b14';

// Map AviationStack flight status to our Flight status type
const mapFlightStatus = (aviationStatus: string): 'scheduled' | 'delayed' | 'departed' | 'landed' => {
  switch (aviationStatus.toLowerCase()) {
    case 'scheduled':
      return 'scheduled';
    case 'active':
      return 'departed';
    case 'landed':
      return 'landed';
    case 'delayed':
      return 'delayed';
    default:
      return 'scheduled';
  }
};

// Convert AviationStack flight to our Flight format
export const transformAviationStackFlight = (flight: AviationStackFlight): Flight => {
  // Find matching airline from our list or create generic one
  const airline = nepaliAirlines.find(
    a => a.code === flight.airline.iata || a.name.toLowerCase().includes(flight.airline.name.toLowerCase())
  ) || {
    id: flight.airline.iata.toLowerCase(),
    name: flight.airline.name,
    code: flight.airline.iata,
    logo: undefined
  };

  return {
    id: `${flight.flight.iata}-${new Date(flight.flight_date).getTime()}`,
    flightNumber: flight.flight.iata,
    airline: {
      id: airline.id,
      name: airline.name,
      code: airline.code,
      logo: airline.logo
    },
    origin: {
      id: flight.departure.iata.toLowerCase(),
      name: flight.departure.airport,
      code: flight.departure.iata,
      city: flight.departure.airport.split(' ')[0] // Simplistic approach, can be improved
    },
    destination: {
      id: flight.arrival.iata.toLowerCase(),
      name: flight.arrival.airport,
      code: flight.arrival.iata,
      city: flight.arrival.airport.split(' ')[0] // Simplistic approach, can be improved
    },
    scheduledDeparture: new Date(flight.departure.scheduled).toISOString(),
    actualDeparture: flight.departure.actual ? new Date(flight.departure.actual).toISOString() : undefined,
    scheduledArrival: new Date(flight.arrival.scheduled).toISOString(),
    actualArrival: flight.arrival.actual ? new Date(flight.arrival.actual).toISOString() : undefined,
    status: mapFlightStatus(flight.flight_status),
    delayMinutes: flight.departure.delay || 0,
    aircraft: flight.aircraft?.model,
    terminal: flight.departure.terminal,
    gate: flight.departure.gate
  };
};

// Fetch flights from AviationStack API using our Supabase Edge Function
export const fetchRealFlightData = async (
  originCode: string, 
  destinationCode: string, 
  airlineCode?: string,
  date?: string
): Promise<Flight[]> => {
  try {
    // Build query parameters
    const params = new URLSearchParams({
      dep_iata: originCode,
      arr_iata: destinationCode,
      flight_date: date || new Date().toISOString().split('T')[0]
    });

    if (airlineCode) {
      params.append('airline_iata', airlineCode);
    }

    console.log('Fetching flight data via Edge Function');

    // Make the API request through our Supabase Edge Function
    const { data, error } = await supabase.functions.invoke('flight-data', {
      body: {
        dep_iata: originCode,
        arr_iata: destinationCode,
        flight_date: date || new Date().toISOString().split('T')[0],
        airline_iata: airlineCode
      }
    });

    if (error) {
      console.error('Edge Function error:', error);
      throw new Error(`Failed to fetch flight data: ${error.message}`);
    }

    console.log('Edge Function response data:', data);

    // Handle API errors
    if (data.error) {
      console.error('AviationStack API error:', data.error);
      throw new Error(`API error: ${data.error.message || 'Unknown error'}`);
    }

    // If successful response but no data.data
    if (!data.data || !Array.isArray(data.data)) {
      console.error('Invalid API response format:', data);
      throw new Error('Invalid API response format');
    }

    // Filter Nepal flights and transform data
    const nepalFlights = data.data.filter(flight => {
      // Filter flights related to Nepal (either origin or destination is in Nepal)
      return flight.departure.iata.startsWith('KT') || 
             flight.arrival.iata.startsWith('KT') ||
             flight.departure.airport.includes('Nepal') || 
             flight.arrival.airport.includes('Nepal');
    });

    return nepalFlights.map(transformAviationStackFlight);
  } catch (error) {
    console.error('Error fetching real flight data:', error);
    
    // Return empty array on failure
    return [];
  }
};

// Fetch flights for multiple dates (3-day view)
export const fetchFlightsForDateRange = async (
  originCode: string,
  destinationCode: string,
  airlineCode?: string,
  startDate?: Date
): Promise<Record<string, Flight[]>> => {
  const start = startDate || new Date();
  const results: Record<string, Flight[]> = {};
  
  try {
    // Fetch for today and next 2 days (3 days total)
    for (let i = 0; i < 3; i++) {
      const currentDate = new Date(start);
      currentDate.setDate(currentDate.getDate() + i);
      const dateString = currentDate.toISOString().split('T')[0];
      
      console.log(`Fetching flights for date: ${dateString}`);
      
      results[dateString] = await fetchRealFlightData(
        originCode,
        destinationCode,
        airlineCode,
        dateString
      );
      
      console.log(`Flights for ${dateString}:`, results[dateString].length);
    }
  } catch (error) {
    console.error('Error in fetchFlightsForDateRange:', error);
  }
  
  return results;
};
