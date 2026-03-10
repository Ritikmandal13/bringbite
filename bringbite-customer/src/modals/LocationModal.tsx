import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, MapPin, Target, Search } from 'lucide-react';
import { useLocationStore } from '../hooks/useLocationStore';
import { useJsApiLoader, GoogleMap, Marker } from '@react-google-maps/api';
import usePlacesAutocomplete, {
    getGeocode,
    getLatLng,
} from "use-places-autocomplete";

const libraries: ("places" | "geometry" | "drawing" | "visualization")[] = ["places"];

const LocationModal: React.FC = () => {
    const { isLocationModalOpen, closeLocationModal, setLocation, lat, lng } = useLocationStore();
    const [mapCenter, setMapCenter] = useState({ lat: 28.4595, lng: 77.0266 }); // Default to Gurgaon
    const [isLocating, setIsLocating] = useState(false);

    // Initialize Google Maps API
    const { isLoaded, loadError } = useJsApiLoader({
        googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "",
        libraries,
    });

    const {
        ready,
        value,
        suggestions: { status, data },
        setValue,
        clearSuggestions,
        init,
    } = usePlacesAutocomplete({
        initOnMount: false,
        requestOptions: {
            // Optional: Bias towards India
            componentRestrictions: { country: "in" }
        },
        debounce: 300,
    });

    // Initialize places autocomplete once the API is fully loaded
    useEffect(() => {
        if (isLoaded) {
            init();
        }
    }, [isLoaded, init]);

    // Update map center if we already have a location
    useEffect(() => {
        if (lat && lng && isLocationModalOpen) {
            setMapCenter({ lat, lng });
        }
    }, [lat, lng, isLocationModalOpen]);

    // Handle place selection from dropdown
    const handleSelect = async (address: string) => {
        setValue(address, false);
        clearSuggestions();

        try {
            const results = await getGeocode({ address });
            const { lat, lng } = await getLatLng(results[0]);
            setMapCenter({ lat, lng });
            setLocation(address, lat, lng);
            closeLocationModal();
        } catch (error) {
            console.error("Error fetching geocode:", error);
        }
    };

    // Auto locate via browser API
    const handleAutoLocate = () => {
        if (!navigator.geolocation) {
            alert("Geolocation is not supported by your browser");
            return;
        }

        setIsLocating(true);
        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const currentLat = position.coords.latitude;
                const currentLng = position.coords.longitude;
                setMapCenter({ lat: currentLat, lng: currentLng });

                // Reverse geocode to get address string
                try {
                    const results = await getGeocode({ location: { lat: currentLat, lng: currentLng } });
                    if (results[0]) {
                        const formattedAddress = results[0].formatted_address;
                        setValue(formattedAddress, false);
                        setLocation(formattedAddress, currentLat, currentLng);
                        closeLocationModal();
                    }
                } catch (error) {
                    console.error("Reverse geocoding failed", error);
                } finally {
                    setIsLocating(false);
                }
            },
            () => {
                alert("Unable to retrieve your location");
                setIsLocating(false);
            }
        );
    };

    if (!isLocationModalOpen) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
                onClick={closeLocationModal}
            >
                <motion.div
                    initial={{ scale: 0.95, opacity: 0, y: 20 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0.95, opacity: 0, y: 20 }}
                    onClick={(e) => e.stopPropagation()}
                    className="relative w-full max-w-lg overflow-hidden bg-white shadow-2xl rounded-2xl flex flex-col h-[600px] max-h-[90vh]"
                >
                    {/* Header */}
                    <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 shrink-0 bg-white z-20">
                        <h2 className="text-xl font-bold font-display text-dark">Select Delivery Location</h2>
                        <button
                            onClick={closeLocationModal}
                            className="p-2 text-gray-400 transition-colors rounded-full hover:bg-gray-100 hover:text-gray-600"
                        >
                            <X size={20} />
                        </button>
                    </div>

                    {/* Content */}
                    <div className="flex flex-col flex-1 overflow-hidden relative">
                        {/* Top Controls Panel */}
                        <div className="shrink-0 bg-white px-6 pb-6 pt-4 shadow-sm relative z-20 flex flex-col gap-4">
                            
                            {/* Search Autocomplete */}
                            <div className="relative z-30">
                                <div className="relative flex items-center">
                                    <Search className="absolute left-4 text-gray-400" size={20} />
                                    <input
                                        value={value}
                                        onChange={(e) => setValue(e.target.value)}
                                        disabled={!ready}
                                        placeholder="Search for your area or street name..."
                                        className="w-full py-3.5 pl-12 pr-4 bg-gray-50 border border-gray-200 text-dark rounded-xl focus:border-primary focus:bg-white focus:outline-none focus:ring-4 focus:ring-primary/10 transition-all placeholder:text-gray-400 font-medium disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                                    />
                                    {value && (
                                        <button 
                                            onClick={() => { setValue(""); clearSuggestions(); }}
                                            className="absolute right-4 text-gray-400 hover:text-gray-600 bg-gray-100 rounded-full p-1"
                                        >
                                            <X size={14} />
                                        </button>
                                    )}
                                </div>

                                {/* Autocomplete Dropdown */}
                                {status === "OK" && (
                                    <ul className="absolute top-[100%] left-0 right-0 mt-2 bg-white rounded-xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.15)] border border-gray-100 max-h-60 overflow-y-auto z-50 custom-scrollbar">
                                        {data.map(({ place_id, description, structured_formatting }) => (
                                            <li
                                                key={place_id}
                                                onClick={() => handleSelect(description)}
                                                className="flex items-start gap-4 p-4 cursor-pointer hover:bg-blue-50 transition-colors border-b border-gray-50 last:border-0"
                                            >
                                                <div className="mt-0.5 bg-blue-100 p-2 rounded-full text-blue-600 shrink-0">
                                                    <MapPin size={16} />
                                                </div>
                                                <div className="flex flex-col">
                                                    <span className="text-sm font-bold text-dark">{structured_formatting.main_text}</span>
                                                    <span className="text-xs text-gray-500 mt-0.5">{structured_formatting.secondary_text}</span>
                                                </div>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>

                            {/* Auto Locate Button */}
                            <button
                                onClick={handleAutoLocate}
                                disabled={isLocating}
                                className="flex items-center gap-3 w-full p-3 rounded-xl font-semibold text-primary hover:bg-primary/5 transition-colors disabled:opacity-50 border border-transparent hover:border-primary/20 group"
                            >
                                <div className="bg-primary/10 p-2 rounded-full group-hover:bg-primary/20 transition-colors">
                                    {isLocating ? (
                                        <div className="w-5 h-5 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
                                    ) : (
                                        <Target size={20} className="text-primary" />
                                    )}
                                </div>
                                <div className="flex flex-col items-start">
                                    <span className="text-sm font-bold">Use Current Location</span>
                                    <span className="text-xs text-gray-500 font-normal">Using GPS</span>
                                </div>
                            </button>
                        </div>

                        {/* Map View */}
                        <div className="flex-1 bg-gray-100 relative min-h-[300px] z-10 border-t border-gray-200">
                            {isLoaded ? (
                                <GoogleMap
                                    mapContainerStyle={{ width: '100%', height: '100%' }}
                                    center={mapCenter}
                                    zoom={15}
                                    options={{ 
                                        disableDefaultUI: true, 
                                        zoomControl: true,
                                        gestureHandling: 'greedy'
                                    }}
                                >
                                    <Marker position={mapCenter} />
                                </GoogleMap>
                            ) : (
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
                                </div>
                            )}
                            {loadError && (
                                <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-50 p-6 text-center">
                                    <MapPin size={40} className="text-gray-300 mb-3" />
                                    <p className="text-red-500 font-semibold mb-1">Map failed to load</p>
                                    <p className="text-xs text-gray-400">Please check your internet connection or API key.</p>
                                </div>
                            )}
                            
                            {/* Gradient Overlay for map top edge */}
                            <div className="absolute top-0 left-0 right-0 h-4 bg-gradient-to-b from-black/5 to-transparent pointer-events-none" />
                        </div>
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
};

export default LocationModal;
