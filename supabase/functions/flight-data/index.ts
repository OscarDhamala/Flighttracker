
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const AVIATION_STACK_API_KEY = Deno.env.get("AVIATION_STACK_API_KEY") || "e45afaf521dbd2532474664b83b59b14";
const AVIATION_STACK_API_URL = "http://api.aviationstack.com/v1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Content-Type": "application/json",
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, {
      headers: corsHeaders,
      status: 204,
    });
  }

  try {
    // Get search params from URL
    const url = new URL(req.url);
    const originCode = url.searchParams.get("dep_iata");
    const destinationCode = url.searchParams.get("arr_iata");
    const flightDate = url.searchParams.get("flight_date");
    const airlineCode = url.searchParams.get("airline_iata");
    
    if (!originCode || !destinationCode || !flightDate) {
      return new Response(
        JSON.stringify({
          error: "Missing required parameters: dep_iata, arr_iata, and flight_date are required",
        }),
        {
          headers: corsHeaders,
          status: 400,
        }
      );
    }

    // Build AviationStack API URL
    const params = new URLSearchParams({
      access_key: AVIATION_STACK_API_KEY,
      dep_iata: originCode,
      arr_iata: destinationCode,
      flight_date: flightDate,
    });

    if (airlineCode) {
      params.append("airline_iata", airlineCode);
    }

    const apiUrl = `${AVIATION_STACK_API_URL}/flights?${params.toString()}`;
    console.log("Fetching from AviationStack API:", apiUrl);

    // Make the API request
    const response = await fetch(apiUrl);
    const data = await response.json();

    // Return the API response
    return new Response(JSON.stringify(data), {
      headers: corsHeaders,
      status: response.status,
    });
  } catch (error) {
    console.error("Error in flight data function:", error);
    
    return new Response(
      JSON.stringify({
        error: error.message || "An error occurred while fetching flight data",
      }),
      {
        headers: corsHeaders,
        status: 500,
      }
    );
  }
});
