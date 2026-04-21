import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, MapPin, Target, Search, Home, UtensilsCrossed, Check } from 'lucide-react';
import { useLocationStore } from '../hooks/useLocationStore';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { addAddress } from '../store/slices/userSlice';
import api from '../services/api';
import { useJsApiLoader, GoogleMap, Marker } from '@react-google-maps/api';
import usePlacesAutocomplete, {
    getGeocode,
    getLatLng,
} from "use-places-autocomplete";

const libraries: ("places" | "geometry" | "drawing" | "visualization")[] = ["places"];

// Helper to clean duplicate chunks from Google Maps API ("8/8, 8/8, Pune") and extract a clean area name
const extractAreaAndSanitize = (result: google.maps.GeocoderResult) => {
    if (!result) return { fullAddress: '', areaName: '' };
    
    // Find precise area name (Koregaon Park, etc)
    const components = result.address_components;
    const sublocality = components.find(c => c.types.includes('sublocality'))?.long_name;
    const neighborhood = components.find(c => c.types.includes('neighborhood'))?.long_name;
    const locality = components.find(c => c.types.includes('locality'))?.long_name;
    const route = components.find(c => c.types.includes('route'))?.long_name;
    
    const areaName = sublocality || neighborhood || locality || route || "Selected Area";
    
    // Sanitize address (remove identical consecutive/duplicate parts)
    const parts = result.formatted_address.split(',').map(p => p.trim());
    const uniqueParts = parts.filter((part, index) => parts.indexOf(part) === index);
    
    return {
        fullAddress: uniqueParts.join(', '),
        areaName
    };
};

const LocationModal: React.FC = () => {
    const dispatch = useAppDispatch();
    const { user } = useAppSelector(state => state.user);
    const { isLocationModalOpen, closeLocationModal, setLocation, lat, lng, address } = useLocationStore();
    const [mapCenter, setMapCenter] = useState({ lat: 28.4595, lng: 77.0266 }); // Default to Gurgaon
    const markerRef = useRef<google.maps.Marker | null>(null);

    // Multi-step state
    const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
    const [isLocating, setIsLocating] = useState(false);
    
    // Step 4 Address details
    const [addressDetails, setAddressDetails] = useState({
        fullAddress: '',
        areaName: '', // Extracted sublocality
        landmark: '',
        deliveryInstructions: '',
        label: 'Home'
    });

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
            const { fullAddress, areaName } = extractAreaAndSanitize(results[0]);
            
            setMapCenter({ lat, lng });
            setAddressDetails(prev => ({ ...prev, fullAddress, areaName }));
            setStep(3); // Move to Map Fine Tune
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
                        const { fullAddress, areaName } = extractAreaAndSanitize(results[0]);
                        setValue(fullAddress, false);
                        setAddressDetails(prev => ({ ...prev, fullAddress, areaName }));
                        setStep(3); // Move to Map fine-tune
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

    const handleSaveAddress = async () => {
        const fullAddr = `${addressDetails.fullAddress}${addressDetails.landmark ? ' (Landmark: ' + addressDetails.landmark + ')' : ''}`;
        const addrType = addressDetails.label === 'Other' ? addressDetails.areaName : addressDetails.label;

        // 1. Set global active location
        setLocation(fullAddr, mapCenter.lat, mapCenter.lng, addressDetails.deliveryInstructions);
        
        // 2. Persist to backend DB (if user is authenticated)
        const token = localStorage.getItem('token');
        if (token) {
            try {
                const res = await api.post('/customer/addresses', {
                    type: addrType,
                    address: fullAddr,
                    deliveryInstructions: addressDetails.deliveryInstructions,
                    lat: mapCenter.lat,
                    lng: mapCenter.lng,
                    isDefault: true
                });
                // Use backend-generated ID for Redux so deletes work
                dispatch(addAddress({
                    type: addrType,
                    area: addressDetails.areaName,
                    address: fullAddr,
                    deliveryInstructions: addressDetails.deliveryInstructions,
                    isDefault: true
                }));
            } catch (err) {
                console.error('Failed to save address to backend:', err);
                // Still save locally as fallback
                dispatch(addAddress({
                    type: addrType,
                    area: addressDetails.areaName,
                    address: fullAddr,
                    deliveryInstructions: addressDetails.deliveryInstructions,
                    isDefault: true
                }));
            }
        } else {
            // Guest user — save locally only
            dispatch(addAddress({
                type: addrType,
                area: addressDetails.areaName,
                address: fullAddr,
                deliveryInstructions: addressDetails.deliveryInstructions,
                isDefault: true
            }));
        }
        
        // 3. Close & Reset
        closeLocationModal();
        setTimeout(() => setStep(1), 300);
    };

    // Reset step when modal opens/closes
    useEffect(() => {
        if (isLocationModalOpen) {
            setStep(1);
        }
    }, [isLocationModalOpen]);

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
                        <div className="flex items-center gap-3">
                            {step > 1 && (
                                <button onClick={() => setStep(step - 1 as any)} className="text-gray-400 hover:text-dark">
                                    <X size={20} className="transform rotate-180" /> {/* Back arrow placeholder */}
                                </button>
                            )}
                            <h2 className="text-xl font-bold font-display text-dark">
                                {step === 1 && "Where should we deliver?"}
                                {step === 2 && "Enter your location"}
                                {step === 3 && "Move pin to exact location"}
                                {step === 4 && "Save Address"}
                            </h2>
                        </div>
                        <button
                            onClick={closeLocationModal}
                            className="p-2 text-gray-400 transition-colors rounded-full hover:bg-gray-100 hover:text-gray-600"
                        >
                            <X size={20} />
                        </button>
                    </div>

                    {/* Content */}
                    <div className="flex flex-col flex-1 overflow-hidden relative bg-white">
                        
                        {/* Step 1: Intent */}
                        {step === 1 && (
                            <div className="p-6 md:p-8 flex flex-col items-center text-center gap-4 md:gap-6 my-auto max-h-[100%] overflow-y-auto custom-scrollbar">
                                {!user?.addresses?.length && (
                                    <div className="w-16 h-16 md:w-20 md:h-20 bg-primary/10 rounded-full flex items-center justify-center mt-2 mb-2 shrink-0">
                                        <MapPin size={32} className="text-primary" />
                                    </div>
                                )}
                                <div>
                                    <h3 className="text-[22px] md:text-2xl font-bold text-dark mb-1">Delivery Location</h3>
                                    <p className="text-sm text-gray-500">Provide your location to see nearby restaurants.</p>
                                </div>

                                {/* SAVED ADDRESSES */}
                                {user && user.addresses && user.addresses.length > 0 && (
                                    <div className="w-full text-left mt-2 mb-2">
                                        <p className="text-[11px] font-black text-gray-400 uppercase tracking-widest mb-3 pl-1">Saved Addresses</p>
                                        <div className="flex flex-col gap-2">
                                            {user.addresses.map((savedAddress) => (
                                                <div 
                                                    key={savedAddress.id}
                                                    onClick={() => {
                                                        setLocation(savedAddress.address, 0, 0, savedAddress.deliveryInstructions); 
                                                        closeLocationModal();
                                                    }}
                                                    className="flex items-start gap-3 p-4 rounded-xl border border-gray-100 hover:border-primary/30 hover:bg-orange-50/30 transition-all cursor-pointer group relative"
                                                >
                                                    <div className="mt-0.5 bg-gray-50 group-hover:bg-white group-hover:shadow-sm p-2 rounded-lg text-gray-400 group-hover:text-primary transition-all shrink-0">
                                                        {savedAddress.type === 'Home' ? <Home size={18} /> : savedAddress.type === 'Work' ? <UtensilsCrossed size={18} /> : <MapPin size={18} />}
                                                    </div>
                                                    <div className="flex-1 pr-6 text-left">
                                                        <h5 className="text-[14px] font-bold text-dark group-hover:text-primary transition-colors">{savedAddress.type}</h5>
                                                        <p className="text-[12px] text-gray-500 mt-0.5 line-clamp-1">{savedAddress.address}</p>
                                                    </div>
                                                    {address?.includes(savedAddress.address.substring(0, 10)) && (
                                                        <div className="absolute right-4 top-1/2 -translate-y-1/2 text-primary bg-primary/10 p-1 rounded-full shrink-0">
                                                            <Check size={14} />
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                <div className="w-full flex flex-col gap-3 mt-2 md:mt-4 pb-2">
                                    <button
                                        onClick={handleAutoLocate}
                                        className="w-full py-3.5 md:py-4 bg-primary text-white rounded-xl font-bold text-[15px] md:text-lg hover:bg-primary/90 transition-colors shadow-lg shadow-primary/25 flex items-center justify-center gap-2"
                                    >
                                        <Target size={18} />
                                        Use current location
                                    </button>
                                    <button
                                        onClick={() => setStep(2)}
                                        className="w-full py-3.5 md:py-4 bg-gray-50 border border-gray-200 text-dark rounded-xl font-bold text-[15px] md:text-lg hover:bg-gray-100 transition-colors"
                                    >
                                        Enter address manually
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Step 2: Search UI & Map */}
                        {(step === 2 || step === 3) && (
                            <>
                                {/* Search Panel (Hidden during step 3) */}
                                {step === 2 && (
                                    <div className="shrink-0 bg-white px-6 pb-6 pt-4 shadow-sm relative z-20 flex flex-col gap-4 border-b border-gray-100">
                                        <div className="relative z-30">
                                            <div className="relative flex items-center">
                                                <Search className="absolute left-4 text-gray-400" size={20} />
                                                <input
                                                    value={value}
                                                    onChange={(e) => setValue(e.target.value)}
                                                    disabled={!ready}
                                                    placeholder="Search for your area..."
                                                    className="w-full py-3.5 pl-12 pr-4 bg-gray-50 border border-gray-200 text-dark rounded-xl focus:border-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all placeholder:text-gray-400 font-medium disabled:opacity-50"
                                                />
                                            </div>

                                            {/* Autocomplete Dropdown */}
                                            {status === "OK" && (
                                                <ul className="absolute top-[100%] left-0 right-0 mt-2 bg-white rounded-xl shadow-xl border border-gray-100 max-h-60 overflow-y-auto z-50 custom-scrollbar">
                                                    {data.map(({ place_id, description, structured_formatting }) => (
                                                        <li
                                                            key={place_id}
                                                            onClick={() => handleSelect(description)}
                                                            className="flex items-start gap-4 p-4 cursor-pointer hover:bg-orange-50 transition-colors border-b border-gray-50"
                                                        >
                                                            <div className="mt-0.5 bg-orange-100 p-2 rounded-full text-primary shrink-0">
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
                                    </div>
                                )}

                                {/* Map View (Interactive during step 3) */}
                                <div className="flex-1 bg-gray-100 relative min-h-[300px] z-10">
                                    {isLoaded ? (
                                        <GoogleMap
                                            mapContainerStyle={{ width: '100%', height: '100%' }}
                                            center={mapCenter}
                                            zoom={16}
                                            options={{ 
                                                disableDefaultUI: true,
                                                gestureHandling: 'greedy'
                                            }}
                                        >
                                            <Marker 
                                                position={mapCenter} 
                                                draggable={step === 3}
                                                onDragEnd={(e) => {
                                                    if (e.latLng) {
                                                        setMapCenter({ lat: e.latLng.lat(), lng: e.latLng.lng() });
                                                    }
                                                }}
                                            />
                                        </GoogleMap>
                                    ) : (
                                        <div className="absolute inset-0 flex items-center justify-center">
                                            <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
                                        </div>
                                    )}

                                    {/* Map overlay controls for step 3 */}
                                    {step === 3 && (
                                        <div className="absolute bottom-6 left-6 right-6">
                                            <div className="bg-white p-4 rounded-xl shadow-xl border border-gray-100">
                                                <p className="text-sm font-bold text-dark mb-1 line-clamp-1">{addressDetails.fullAddress}</p>
                                                <p className="text-xs text-gray-500 mb-4">Drag the map pin to adjust your exact location</p>
                                                <button
                                                    onClick={() => setStep(4)}
                                                    className="w-full py-3 bg-primary text-white rounded-lg font-bold hover:bg-primary/90 transition-colors"
                                                >
                                                    Confirm Location
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </>
                        )}

                        {/* Step 4: Save Details */}
                        {step === 4 && (
                            <div className="p-6 flex-1 overflow-y-auto">
                                <div className="bg-orange-50 p-4 rounded-xl mb-6">
                                    <div className="flex items-start gap-3">
                                        <MapPin className="text-primary shrink-0 mt-0.5" size={20} />
                                        <div>
                                            <p className="text-sm font-bold text-dark">Selected Address</p>
                                            <p className="text-xs text-gray-600 mt-1 leading-relaxed">{addressDetails.fullAddress}</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-5">
                                    <div>
                                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Save address as</label>
                                        <div className="flex gap-3">
                                            {['Home', 'Work', 'Gym', 'Other'].map(label => (
                                                <button
                                                    key={label}
                                                    onClick={() => setAddressDetails(prev => ({ ...prev, label }))}
                                                    className={`px-4 py-2 rounded-full text-sm font-bold border transition-colors ${
                                                        addressDetails.label === label 
                                                        ? 'bg-primary/10 border-primary text-primary' 
                                                        : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                                                    }`}
                                                >
                                                    {label}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">House/Flat/Floor No.</label>
                                        <input
                                            value={addressDetails.landmark}
                                            onChange={(e) => setAddressDetails(prev => ({ ...prev, landmark: e.target.value }))}
                                            placeholder="Eg: Flat 4B, 3rd Floor"
                                            className="w-full py-3 px-4 bg-gray-50 border border-gray-200 text-dark rounded-xl focus:border-primary focus:bg-white focus:outline-none"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Delivery Instructions</label>
                                        <input
                                            value={addressDetails.deliveryInstructions}
                                            onChange={(e) => setAddressDetails(prev => ({ ...prev, deliveryInstructions: e.target.value }))}
                                            placeholder="Eg: Call me when you arrive"
                                            className="w-full py-3 px-4 bg-gray-50 border border-gray-200 text-dark rounded-xl focus:border-primary focus:bg-white focus:outline-none"
                                        />
                                    </div>
                                </div>

                                <div className="mt-8">
                                    <button
                                        onClick={handleSaveAddress}
                                        className="w-full py-4 bg-primary text-white rounded-xl font-bold text-lg hover:bg-primary/90 transition-colors shadow-lg shadow-primary/25"
                                    >
                                        Save & Continue
                                    </button>
                                </div>
                            </div>
                        )}
                        
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
};

export default LocationModal;
