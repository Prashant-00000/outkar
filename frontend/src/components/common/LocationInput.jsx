import React, { useState } from 'react';
import { MapPin, Navigation } from 'lucide-react';

const LocationInput = ({ onLocationFetch, className = '' }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGetLocation = () => {
    setError('');
    
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser');
      return;
    }

    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          
          // Use OpenStreetMap Nominatim for Reverse Geocoding
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`,
            {
              headers: {
                'Accept-Language': 'en-US,en' // enforce English
              }
            }
          );

          if (!response.ok) {
            throw new Error('Failed to fetch location details');
          }

          const data = await response.json();
          
          if (data && data.address) {
            const addr = data.address;
            
            // Extract the most relevant city/town/village
            const city = addr.city || addr.town || addr.village || addr.suburb || addr.county || '';
            const state = addr.state || '';
            
            // Create a general formatted address, prioritizing local identifiers
            const parts = [
              addr.neighbourhood,
              addr.suburb,
              city,
              state,
              addr.postcode
            ].filter(Boolean);
            
            const fullAddress = parts.join(', ');

            onLocationFetch({
              city,
              state,
              address: fullAddress,
              raw: data,
            });
          } else {
            throw new Error('Could not resolve address');
          }
        } catch (err) {
          setError(err.message || 'Error occurred while fetching location');
        } finally {
          setLoading(false);
        }
      },
      (geoError) => {
        setLoading(false);
        switch (geoError.code) {
          case geoError.PERMISSION_DENIED:
            setError('Location permission denied.');
            break;
          case geoError.POSITION_UNAVAILABLE:
            setError('Location information is unavailable.');
            break;
          case geoError.TIMEOUT:
            setError('The request to get user location timed out.');
            break;
          default:
            setError('An unknown error occurred.');
            break;
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      }
    );
  };

  return (
    <div className={`mt-2 ${className}`}>
      <button
        type="button"
        onClick={handleGetLocation}
        disabled={loading}
        className="flex items-center gap-2 px-4 py-2 bg-stone-100 hover:bg-stone-200 border-2 border-stone-200 hover:border-primary text-darkBase font-bold rounded-md transition-all duration-200 focus:outline-none"
      >
        {loading ? (
          <span className="flex items-center gap-2">
            <span className="w-4 h-4 border-2 border-darkBase border-t-transparent rounded-full animate-spin"></span>
            Fetching...
          </span>
        ) : (
          <>
            <Navigation size={18} className="text-primary" />
            <span className="text-sm">Use Current Location</span>
          </>
        )}
      </button>
      {error && (
        <p className="text-xs text-red-600 font-bold mt-2 flex justify-start items-center gap-1">
          <MapPin size={12} /> {error}
        </p>
      )}
    </div>
  );
};

export default LocationInput;
