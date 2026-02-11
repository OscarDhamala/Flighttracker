
import { createClient } from '@supabase/supabase-js';

// Get Supabase URL and anon key from environment variables or use default values
// In a production environment, these should be properly set in your deployment
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://your-project-url.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'your-anon-key';

// Display warning for development purposes
if (supabaseUrl === 'https://your-project-url.supabase.co' || supabaseAnonKey === 'your-anon-key') {
  console.warn(
    'Using default Supabase credentials. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY environment variables. ' +
    'You can find these in your Supabase project settings -> API section.'
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Types for flight data
export type SupabaseFlight = {
  id: string;
  flight_number: string;
  airline_id: string;
  origin_code: string;
  destination_code: string;
  scheduled_departure: string;
  actual_departure?: string;
  scheduled_arrival: string;
  actual_arrival?: string;
  status: string;
  delay_minutes?: number;
  aircraft?: string;
  terminal?: string;
  gate?: string;
  created_at: string;
  updated_at: string;
};

// Type for flight subscription updates
export type FlightUpdate = {
  id: string;
  status?: string;
  delay_minutes?: number;
  actual_departure?: string;
  actual_arrival?: string;
  updated_at: string;
};

// Function to subscribe to real-time flight updates
export const subscribeToFlightUpdates = (
  flightId: string,
  callback: (update: FlightUpdate) => void
) => {
  const subscription = supabase
    .channel(`flight-updates-${flightId}`)
    .on(
      'postgres_changes',
      {
        event: 'UPDATE',
        schema: 'public',
        table: 'flights',
        filter: `id=eq.${flightId}`,
      },
      (payload) => {
        callback(payload.new as FlightUpdate);
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(subscription);
  };
};

// Function to fetch all flights based on criteria
export const fetchFlights = async (
  origin?: string,
  destination?: string,
  airline?: string,
  date?: string
) => {
  let query = supabase.from('flights').select(`
    *,
    airline:airlines(id, name, code, logo),
    origin:airports!flights_origin_code_fkey(id, name, code, city),
    destination:airports!flights_destination_code_fkey(id, name, code, city)
  `);

  // Add filters based on parameters
  if (origin) {
    query = query.eq('origin_code', origin);
  }
  if (destination) {
    query = query.eq('destination_code', destination);
  }
  if (airline) {
    query = query.eq('airline_id', airline);
  }
  if (date) {
    // Assuming date is in YYYY-MM-DD format
    query = query.gte('scheduled_departure', `${date}T00:00:00`)
      .lte('scheduled_departure', `${date}T23:59:59`);
  } else {
    // Default to today's flights if no date is specified
    const today = new Date().toISOString().split('T')[0];
    query = query.gte('scheduled_departure', `${today}T00:00:00`)
      .lte('scheduled_departure', `${today}T23:59:59`);
  }

  const { data, error } = await query;

  if (error) {
    console.error('Error fetching flights:', error);
    return [];
  }

  return data || [];
};

// Function to register for flight notifications
export const registerForNotifications = async (flightId: string, userId: string) => {
  const { data, error } = await supabase
    .from('flight_notifications')
    .upsert([
      {
        flight_id: flightId,
        user_id: userId,
        created_at: new Date().toISOString(),
      },
    ]);

  if (error) {
    console.error('Error registering for notifications:', error);
    return false;
  }

  return true;
};

// Function to unregister from flight notifications
export const unregisterFromNotifications = async (flightId: string, userId: string) => {
  const { error } = await supabase
    .from('flight_notifications')
    .delete()
    .match({ flight_id: flightId, user_id: userId });

  if (error) {
    console.error('Error unregistering from notifications:', error);
    return false;
  }

  return true;
};

// Function to check if user is registered for flight notifications
export const checkNotificationStatus = async (flightId: string, userId: string) => {
  const { data, error } = await supabase
    .from('flight_notifications')
    .select('*')
    .eq('flight_id', flightId)
    .eq('user_id', userId)
    .single();

  if (error && error.code !== 'PGRST116') { // PGRST116 is "no rows returned" error code
    console.error('Error checking notification status:', error);
    return false;
  }

  return !!data;
};
