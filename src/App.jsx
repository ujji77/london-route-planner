import { useState, useEffect } from 'react';
import MapView from './components/MapView';
import BottomDrawer from './components/BottomDrawer';
import { NavigationArrow } from '@phosphor-icons/react';
import ChargeAlert from './components/ChargeAlert';
import { isChargingTime, getChargingHours, congestionZoneBoundary } from './data/congestionZone';
import { simpleRouteCheck, formatDistance, formatDuration } from './utils/routeUtils';

function App() {
  const [waypoints, setWaypoints] = useState([]);
  const [routeInfo, setRouteInfo] = useState(null);
  const [showCongestionZone, setShowCongestionZone] = useState(true);
  const [selectedTime, setSelectedTime] = useState(new Date());
  const [showChargeAlert, setShowChargeAlert] = useState(false);
  const [alertDismissed, setAlertDismissed] = useState(false);

  const handleRouteRequest = (points) => {
    console.log("App: handleRouteRequest received points:", points);
    setWaypoints(points);
    // Reset alerts when new route is requested
    setShowChargeAlert(false);
    setAlertDismissed(false);
  };

  const handleRouteFound = (info) => {
    setRouteInfo(info);

    // Check for congestion charge
    if (!alertDismissed && simpleRouteCheck(info.coordinates, congestionZoneBoundary)) {
      if (isChargingTime(selectedTime)) {
        setShowChargeAlert(true);
      }
    }
  };

  const handleClearRoute = () => {
    setWaypoints([]);
    setRouteInfo(null);
    setShowChargeAlert(false);
    setAlertDismissed(false);
  };

  const handleToggleZone = () => {
    setShowCongestionZone(!showCongestionZone);
  };

  const handleDismissAlert = () => {
    setAlertDismissed(true);
    setShowChargeAlert(false);
  };

  const chargingHours = getChargingHours();
  const chargeAmount = isChargingTime(selectedTime) ? "£15.00" : "Free";

  return (
    <div className="relative w-full h-screen overflow-hidden bg-gray-100">
      {/* Floating Header */}
      <div className="absolute top-0 left-0 right-0 z-[500] p-6 pointer-events-none">
        <div className="bg-white/90 backdrop-blur-xl shadow-lg rounded-2xl p-4 inline-flex items-center gap-3 pointer-events-auto border border-white/50">
          <div className="bg-blue-600 text-white p-2 rounded-xl shadow-blue-200 shadow-md">
            <NavigationArrow size={24} weight="fill" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-gray-900 leading-none">London Route Planner</h1>
            <p className="text-xs text-gray-500 font-medium mt-0.5">Smart Navigation</p>
          </div>
        </div>
      </div>

      {/* Full Screen Map */}
      <MapView
        waypoints={waypoints}
        showCongestionZone={showCongestionZone}
        onRouteFound={handleRouteFound}
      />

      <BottomDrawer
        onRouteRequest={handleRouteRequest}
        onClearRoute={handleClearRoute}
        routeInfo={routeInfo}
        selectedTime={selectedTime}
        onTimeChange={setSelectedTime}
        showCongestionZone={showCongestionZone}
        onToggleZone={handleToggleZone}
        chargingHours={chargingHours}
      />

      {/* Charge Alert Overlay */}
      {showChargeAlert && (
        <ChargeAlert
          onDismiss={handleDismissAlert}
          amount={chargeAmount}
        />
      )}
    </div>
  );
}

export default App;
