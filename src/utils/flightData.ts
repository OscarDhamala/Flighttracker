
// Flight status types
export type FlightStatus = 'scheduled' | 'delayed' | 'departed' | 'landed';

// Airline type
export interface Airline {
  id: string;
  name: string;
  code: string;
  logo?: string; // Changed from required to optional
}

// Airport type
export interface Airport {
  id: string;
  name: string;
  code: string;
  city: string;
}

// Flight type
export interface Flight {
  id: string;
  flightNumber: string;
  airline: Airline;
  origin: Airport;
  destination: Airport;
  scheduledDeparture: string; // ISO string
  actualDeparture?: string; // ISO string, if departed
  scheduledArrival: string; // ISO string
  actualArrival?: string; // ISO string, if landed
  status: FlightStatus;
  delayMinutes?: number;
  aircraft?: string;
  terminal?: string;
  gate?: string;
}

// Nepal Airlines
export const nepaliAirlines: Airline[] = [
  {
    id: 'buddha',
    name: 'Buddha Air',
    code: 'BHA',
    logo: '/airlines/buddha-air.png'
  },
  {
    id: 'yeti',
    name: 'Yeti Airlines',
    code: 'YTA',
    logo: '/airlines/yeti-airlines.png'
  },
  {
    id: 'shree',
    name: 'Shree Airlines',
    code: 'SHA',
    logo: '/airlines/shree-airlines.png'
  },
  {
    id: 'simrik',
    name: 'Simrik Airlines',
    code: 'SMA',
    logo: '/airlines/simrik-airlines.png'
  },
  {
    id: 'saurya',
    name: 'Saurya Airlines',
    code: 'SAY',
    logo: '/airlines/saurya-airlines.png'
  },
  {
    id: 'tara',
    name: 'Tara Air',
    code: 'TAR',
    logo: '/airlines/tara-air.png'
  },
  {
    id: 'nepal',
    name: 'Nepal Airlines',
    code: 'RNA',
    logo: '/airlines/nepal-airlines.png'
  },
  {
    id: 'summit',
    name: 'Summit Air',
    code: 'SMA',
    logo: '/airlines/summit-air.png'
  }
];

// Nepal Airports
export const nepaliAirports: Airport[] = [
  {
    id: 'ktm',
    name: 'Tribhuvan International Airport',
    code: 'KTM',
    city: 'Kathmandu'
  },
  {
    id: 'pkr',
    name: 'Pokhara Airport',
    code: 'PKR',
    city: 'Pokhara'
  },
  {
    id: 'bhr',
    name: 'Bharatpur Airport',
    code: 'BHR',
    city: 'Bharatpur'
  },
  {
    id: 'bwa',
    name: 'Gautam Buddha International Airport',
    code: 'BWA',
    city: 'Bhairahawa'
  },
  {
    id: 'bju',
    name: 'Biratnagar Airport',
    code: 'BIR',
    city: 'Biratnagar'
  },
  {
    id: 'dpr',
    name: 'Janakpur Airport',
    code: 'JKR',
    city: 'Janakpur'
  },
  {
    id: 'spn',
    name: 'Nepalgunj Airport',
    code: 'KEP',
    city: 'Nepalgunj'
  },
  {
    id: 'luk',
    name: 'Tenzing-Hillary Airport',
    code: 'LUA',
    city: 'Lukla'
  }
];

// Generate random time today
const getRandomTimeToday = (hoursOffset: number = 0): string => {
  const now = new Date();
  const time = new Date();
  time.setHours(now.getHours() + hoursOffset);
  time.setMinutes(Math.floor(Math.random() * 60));
  return time.toISOString();
};

// Generate mock flight data
export const generateMockFlights = (
  origin: string, 
  destination: string, 
  airline?: string,
  date?: string
): Flight[] => {
  const flights: Flight[] = [];
  const originAirport = nepaliAirports.find(a => a.id === origin);
  const destinationAirport = nepaliAirports.find(a => a.id === destination);
  
  if (!originAirport || !destinationAirport) {
    return [];
  }
  
  const airlinesToUse = airline 
    ? nepaliAirlines.filter(a => a.id === airline)
    : nepaliAirlines;
    
  airlinesToUse.forEach(airlineObj => {
    // Generate 1-3 flights per airline
    const flightsCount = Math.floor(Math.random() * 3) + 1;
    
    for (let i = 0; i < flightsCount; i++) {
      const departureTime = getRandomTimeToday(i);
      const arrivalOffset = Math.floor(Math.random() * 2) + 1; // 1-2 hours flight
      const arrivalTime = new Date(new Date(departureTime).getTime() + arrivalOffset * 60 * 60 * 1000).toISOString();
      
      // Random status
      const statusRand = Math.random();
      let status: FlightStatus = 'scheduled';
      let delayMinutes: number | undefined = undefined;
      let actualDeparture: string | undefined = undefined;
      let actualArrival: string | undefined = undefined;
      
      // Today's flights can have different statuses
      if (statusRand < 0.3) {
        status = 'scheduled';
      } else if (statusRand < 0.5) {
        status = 'delayed';
        delayMinutes = Math.floor(Math.random() * 120) + 15; // 15-135 minute delay
      } else if (statusRand < 0.8) {
        status = 'departed';
        actualDeparture = new Date().toISOString();
      } else {
        status = 'landed';
        actualDeparture = new Date(new Date().getTime() - 60 * 60 * 1000).toISOString(); // 1 hour ago
        actualArrival = new Date().toISOString();
      }
      
      flights.push({
        id: `${airlineObj.code}-${Math.floor(Math.random() * 9000) + 1000}`,
        flightNumber: `${airlineObj.code} ${Math.floor(Math.random() * 900) + 100}`,
        airline: airlineObj,
        origin: originAirport,
        destination: destinationAirport,
        scheduledDeparture: departureTime,
        scheduledArrival: arrivalTime,
        status,
        delayMinutes,
        actualDeparture,
        actualArrival,
        terminal: `T${Math.floor(Math.random() * 2) + 1}`,
        gate: `G${Math.floor(Math.random() * 20) + 1}`
      });
    }
  });
  
  return flights.sort((a, b) => 
    new Date(a.scheduledDeparture).getTime() - new Date(b.scheduledDeparture).getTime()
  );
};

// Format date/time functions
export const formatTime = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleTimeString('en-US', { 
    hour: '2-digit', 
    minute: '2-digit',
    hour12: true 
  });
};

export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { 
    day: 'numeric',
    month: 'short'
  });
};

// Get flight status display text
export const getStatusDisplay = (flight: Flight): string => {
  switch (flight.status) {
    case 'scheduled':
      return 'On Time';
    case 'delayed':
      return `Delayed by ${flight.delayMinutes} min`;
    case 'departed':
      return 'Departed';
    case 'landed':
      return 'Landed';
    default:
      return 'Unknown';
  }
};

// Get remaining flight time in minutes
export const getRemainingFlightTime = (flight: Flight): number | null => {
  if (flight.status !== 'departed') return null;
  
  const now = new Date().getTime();
  const arrival = new Date(flight.scheduledArrival).getTime();
  
  // If already past the scheduled arrival, return 0
  if (now > arrival) return 0;
  
  // Return minutes remaining
  return Math.floor((arrival - now) / (1000 * 60));
};

// Format remaining time as string
export const formatRemainingTime = (minutes: number): string => {
  if (minutes < 60) {
    return `${minutes} min`;
  }
  
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  
  if (remainingMinutes === 0) {
    return `${hours} hr`;
  }
  
  return `${hours} hr ${remainingMinutes} min`;
};
