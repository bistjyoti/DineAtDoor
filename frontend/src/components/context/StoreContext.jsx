import { createContext, useEffect, useState, useCallback } from "react";
import axios from "axios";

export const StoreContext = createContext(null);

const isValidJwt = (token) => {
    return typeof token === 'string' && token.split('.').length === 3 && token !== 'undefined' && token !== 'null';
};

const DEFAULT_COORDS = { lat: 29.8543, lng: 77.8880 };

const StoreContextProvider = (props) => {
    const [food_list, setFoodList] = useState([]); 
    const [restaurant_list, setRestaurantList] = useState([]);
    const [cartItems, setCartItems] = useState({});
    const [token, setToken] = useState(localStorage.getItem("token") || ""); 
    const [userRole, setUserRole] = useState(localStorage.getItem("role") || "user");
    
    const [currentLocation, setCurrentLocation] = useState("Kishanpur, Roorkee 📍");
    const [locationCoords, setLocationCoords] = useState(() => {
        const savedCoords = localStorage.getItem("savedLocationCoords");
        return savedCoords ? JSON.parse(savedCoords) : DEFAULT_COORDS;
    });

    const [orders, setOrders] = useState(() => {
        const savedOrders = localStorage.getItem("allOrders");
        return savedOrders ? JSON.parse(savedOrders) : [];
    });
    
    const [isManualLocation, setIsManualLocation] = useState(() => localStorage.getItem("isManualLocation") === "true");

    const [isFlashSaleActive, setIsFlashSaleActive] = useState(() => {
        return localStorage.getItem('isFlashSaleOn') === 'true';
    });
    
    const url = import.meta.env.VITE_API_URL || (
        window.location.hostname === "localhost" 
            ? "http://localhost:4000" 
            : "https://dineatdoor.onrender.com"
    ); 

    useEffect(() => {
        localStorage.setItem("allOrders", JSON.stringify(orders));
        localStorage.setItem("role", userRole);
    }, [orders, userRole]);

    const toggleFlashSale = () => {
        const newStatus = !isFlashSaleActive;
        setIsFlashSaleActive(newStatus);
        localStorage.setItem('isFlashSaleOn', newStatus);
    };

    const addOrderToAdmin = (newOrder) => {
        setOrders((prev) => [...prev, { ...newOrder, id: Date.now(), status: "Pending" }]);
    };

    const acceptOrder = (orderId) => {
        setOrders((prev) => prev.map(o => o.id === orderId ? { ...o, status: "Accepted ✅" } : o));
    };

    const fetchFoodList = useCallback(async () => {
        try {
            const response = await axios.get(`${url}/api/food/list`);
            if (response.data.success) setFoodList(response.data.data);
        } catch (error) { console.error("Error fetching food:", error); }
    }, [url]);

    const fetchRestaurantList = useCallback(async (coords) => {
        try {
            if (coords?.lat && coords?.lng) {
                const nearbyRes = await axios.get(`${url}/api/restaurant/nearby`, {
                    params: { lat: coords.lat, lng: coords.lng, maxDistance: 50 }
                });
                if (nearbyRes.data.success && nearbyRes.data.data?.length > 0) {
                    setRestaurantList(nearbyRes.data.data);
                    return;
                }
            }
            const response = await axios.get(`${url}/api/restaurant/list`);
            if (response.data.success && response.data.data?.length > 0) {
                setRestaurantList(response.data.data);
                return;
            }
            await axios.get(`${url}/api/restaurant/sync-live`, { params: { lat: coords?.lat, lng: coords?.lng } });
            const refreshed = await axios.get(`${url}/api/restaurant/list`);
            if (refreshed.data.success) setRestaurantList(refreshed.data.data || []);
        } catch (error) { setRestaurantList([]); }
    }, [url]);

    const reverseGeocode = useCallback(async (lat, lng) => {
        try {
            const res = await axios.get(`https://nominatim.openstreetmap.org/reverse`, {
                params: { format: "json", lat, lon: lng }
            });
            const addr = res.data?.address;
            const label = [addr?.suburb || addr?.neighbourhood || addr?.road, addr?.city || addr?.town || addr?.state]
                .filter(Boolean)
                .join(", ");
            if (label) {
                setCurrentLocation(label);
                localStorage.setItem("savedLocation", label);
            }
        } catch (err) {
            console.error("Reverse geocode failed:", err);
        }
    }, []);

    const detectCurrentLocation = useCallback(() => {
        if (!navigator.geolocation) return;
        setIsManualLocation(false);
        localStorage.setItem("isManualLocation", "false");
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
                setIsManualLocation(true);
                localStorage.setItem("isManualLocation", "true");
                setLocationCoords(coords);
                reverseGeocode(coords.lat, coords.lng);
            },
            (err) => console.warn("Geolocation permission/error:", err.message),
            { enableHighAccuracy: true, timeout: 10000 }
        );
    }, [reverseGeocode, isManualLocation]);

    const searchLocationByText = useCallback(async (query) => {
        if (!query?.trim()) return false;
        try {
            const res = await axios.get(`https://nominatim.openstreetmap.org/search`, {
                params: { format: "json", q: query, limit: 1 }
            });
            if (res.data?.length > 0) {
                const hit = res.data[0];
                const coords = { lat: parseFloat(hit.lat), lng: parseFloat(hit.lon) };
                setIsManualLocation(true);
                localStorage.setItem("isManualLocation", "true");
                setLocationCoords(coords);
                setCurrentLocation(hit.display_name.split(",").slice(0, 2).join(", "));
                localStorage.setItem("savedLocation", hit.display_name.split(",").slice(0, 2).join(", "));
                return true;
            }
        } catch (err) {
            console.error("Location search failed:", err);
        }
        return false;
    }, []);

    const addToCart = async (itemId) => {
        setCartItems((prev) => ({ ...prev, [itemId]: (prev[itemId] || 0) + 1 }));
        const activeToken = token || localStorage.getItem("token");
        if (activeToken) {
            try { await axios.post(`${url}/api/cart/add`, { itemId }, { headers: { token: activeToken } }); } 
            catch (error) { console.error(error); }
        }
    };

    const removeFromCart = async (itemId) => {
        setCartItems((prev) => ({ ...prev, [itemId]: Math.max(0, (prev[itemId] || 1) - 1) }));
        const activeToken = token || localStorage.getItem("token");
        if (activeToken) {
            try { await axios.post(`${url}/api/cart/remove`, { itemId }, { headers: { token: activeToken } }); } 
            catch (error) { console.error(error); }
        }
    };

    const getTotalCartAmount = () => {
        let totalAmount = 0;
        for (const item in cartItems) {
            if (cartItems[item] > 0) {
                let itemInfo = food_list.find((product) => product._id === item);
                if (itemInfo) totalAmount += itemInfo.price * cartItems[item];
            }
        }
        return totalAmount;
    };

    useEffect(() => {
        const loadInitialAppState = async () => {
            await fetchFoodList();
            const storedToken = localStorage.getItem("token");
            if (storedToken && isValidJwt(storedToken)) {
                setToken(storedToken);
                try {
                    const cartResponse = await axios.post(`${url}/api/cart/get`, {}, { headers: { token: storedToken } });
                    if (cartResponse.data.success) setCartItems(cartResponse.data.cartData || {});
                } catch (err) { console.error(err); }
            }
        };
        loadInitialAppState();
    }, [fetchFoodList, url, token]); 

    useEffect(() => {
        if (locationCoords) {
            localStorage.setItem("savedLocationCoords", JSON.stringify(locationCoords));
            fetchRestaurantList(locationCoords);
        }
    }, [locationCoords, fetchRestaurantList]);

    useEffect(() => {
        if (!navigator.geolocation || isManualLocation) return;
        const watchId = navigator.geolocation.watchPosition(
            (pos) => {
                const next = { lat: pos.coords.latitude, lng: pos.coords.longitude };
                setLocationCoords((prev) => {
                    if (!prev) {
                        reverseGeocode(next.lat, next.lng);
                        return next;
                    }
                    const moved = Math.abs(prev.lat - next.lat) > 0.002 || Math.abs(prev.lng - next.lng) > 0.002;
                    if (moved) {
                        reverseGeocode(next.lat, next.lng);
                        return next;
                    }
                    return prev;
                });
            },
            () => {},
            { enableHighAccuracy: false, maximumAge: 60000, timeout: 10000 }
        );
        return () => navigator.geolocation.clearWatch(watchId);
    }, [reverseGeocode, isManualLocation]);

    const contextValue = {
        food_list, restaurant_list, cartItems, setCartItems, addToCart, removeFromCart, getTotalCartAmount,
        url, token, setToken, userRole, setUserRole, currentLocation, setCurrentLocation, 
        locationCoords, setLocationCoords, detectCurrentLocation, searchLocationByText,
        orders, addOrderToAdmin, acceptOrder, 
        isFlashSaleActive, toggleFlashSale
    };

    return (
        <StoreContext.Provider value={contextValue}>
            {props.children}
        </StoreContext.Provider>
    );
};

export default StoreContextProvider;