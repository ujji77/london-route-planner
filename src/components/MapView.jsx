import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, GeoJSON, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet-routing-machine';
import { congestionZoneBoundary } from '../data/congestionZone';

// Fix for default marker icons in React-Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const RoutingMachine = ({ map, waypoints, onRouteFound }) => {
    const routingControlRef = useRef(null);

    useEffect(() => {
        if (!map) return;
        if (!L.Routing) return;

        const routingControl = L.Routing.control({
            waypoints: [],
            routeWhileDragging: false,
            showAlternatives: false,
            addWaypoints: false,
            draggableWaypoints: false,
            fitSelectedRoutes: true,
            show: false,
            router: L.Routing.osrmv1({
                serviceUrl: 'https://router.project-osrm.org/route/v1',
                profile: 'driving'
            }),
            lineOptions: {
                styles: [{ color: '#3B82F6', weight: 6, opacity: 0.8 }]
            },
            createMarker: function (i, waypoint, n) {
                const isStart = i === 0;
                const isEnd = i === n - 1;

                let markerHtml = '';

                if (isStart) {
                    markerHtml = `
                        <div class="relative">
                            <div class="w-8 h-8 bg-emerald-500 rounded-full border-4 border-white shadow-lg flex items-center justify-center">
                                <div class="w-2.5 h-2.5 bg-white rounded-full"></div>
                            </div>
                            <div class="absolute -bottom-2 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[8px] border-t-white"></div>
                        </div>
                    `;
                } else if (isEnd) {
                    markerHtml = `
                        <div class="relative">
                            <div class="w-8 h-8 bg-rose-500 rounded-full border-4 border-white shadow-lg flex items-center justify-center animate-bounce">
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" class="w-4 h-4 text-white fill-current"><path d="M229.66,109.66l-48,48a8,8,0,0,1-11.32-11.32L204.69,112H104a40,40,0,0,0-40,40v40a8,8,0,0,1-16,0V152a56,56,0,0,1,56-56h100.69L170.34,61.66a8,8,0,0,1,11.32-11.32l48,48A8,8,0,0,1,229.66,109.66Z"></path></svg>
                            </div>
                            <div class="absolute -bottom-2 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[8px] border-t-white"></div>
                        </div>
                    `;
                } else {
                    // Intermediate Stop
                    markerHtml = `
                        <div class="relative">
                            <div class="w-8 h-8 bg-blue-500 rounded-full border-4 border-white shadow-lg flex items-center justify-center">
                                <span class="text-white font-bold text-sm">${i}</span>
                            </div>
                            <div class="absolute -bottom-2 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[8px] border-t-white"></div>
                        </div>
                    `;
                }

                const marker = L.marker(waypoint.latLng, {
                    draggable: false,
                    icon: L.divIcon({
                        className: 'bg-transparent',
                        html: markerHtml,
                        iconSize: [32, 42],
                        iconAnchor: [16, 42],
                        popupAnchor: [0, -36]
                    })
                });

                return marker;
            }
        }).addTo(map);

        routingControl.on('routesfound', function (e) {
            const routes = e.routes;
            const route = routes[0];

            if (route && onRouteFound) {
                const coordinates = route.coordinates.map(coord => [coord.lng, coord.lat]);

                onRouteFound({
                    coordinates,
                    distance: route.summary.totalDistance < 1000
                        ? `${Math.round(route.summary.totalDistance)} m`
                        : `${(route.summary.totalDistance / 1000).toFixed(1)} km`,
                    duration: route.summary.totalTime > 3600
                        ? `${Math.floor(route.summary.totalTime / 3600)} h ${Math.round((route.summary.totalTime % 3600) / 60)} min`
                        : `${Math.round(route.summary.totalTime / 60)} min`,
                    waypoints: route.waypoints,
                    instructions: route.instructions
                });
            }
        });

        routingControlRef.current = routingControl;

        return () => {
            if (map && routingControlRef.current) {
                map.removeControl(routingControlRef.current);
            }
        };
    }, [map]);

    useEffect(() => {
        console.log("MapView: waypoints updated:", waypoints);
        if (routingControlRef.current && waypoints && waypoints.length >= 2) {
            try {
                const leafletWaypoints = waypoints.map(pt => L.latLng(pt.lat, pt.lon));
                console.log("MapView: Setting routing waypoints:", leafletWaypoints);
                routingControlRef.current.setWaypoints(leafletWaypoints);
            } catch (e) {
                console.error("Error setting waypoints:", e);
            }
        } else if (routingControlRef.current) {
            routingControlRef.current.setWaypoints([]);
        }
    }, [waypoints]);

    return null;
};

const MapController = ({ waypoints, onRouteFound }) => {
    const map = useMap();
    // Force re-mount when waypoints length changes to ensure control is re-initialized
    return <RoutingMachine key={waypoints.length} map={map} waypoints={waypoints} onRouteFound={onRouteFound} />;
};

const CongestionZoneLayer = () => {
    const zoneStyle = {
        fillColor: '#EF4444',
        fillOpacity: 0.15,
        color: '#DC2626',
        weight: 2,
        opacity: 0.6,
        dashArray: '5, 10'
    };

    return (
        <GeoJSON
            data={congestionZoneBoundary}
            style={zoneStyle}
        />
    );
};

export default function MapView({ waypoints, showCongestionZone, onRouteFound }) {
    return (
        <MapContainer
            center={[51.505, -0.09]}
            zoom={13}
            zoomControl={false}
            className="h-full w-full z-0"
        >
            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
            />

            {showCongestionZone && <CongestionZoneLayer />}

            <MapController
                waypoints={waypoints}
                onRouteFound={onRouteFound}
            />
        </MapContainer>
    );
}
