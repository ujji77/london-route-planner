import { useState, useEffect, useRef } from 'react';
import { MapPin, NavigationArrow, MagnifyingGlass, X, Clock, Warning, CaretUp, CaretDown, List, ArrowLeft, CarProfile, Plus, Trash } from '@phosphor-icons/react';
import { searchLocation } from '../utils/geocoding';

export default function BottomDrawer({
  onRouteRequest,
  onClearRoute,
  routeInfo,
  selectedTime,
  onTimeChange,
  showCongestionZone,
  onToggleZone,
  chargingHours
}) {
  const [isOpen, setIsOpen] = useState(true);
  const [showDirections, setShowDirections] = useState(false);

  // Route State
  const [startQuery, setStartQuery] = useState('');
  const [startCoords, setStartCoords] = useState(null);
  const [startResults, setStartResults] = useState([]);

  const [endQuery, setEndQuery] = useState('');
  const [endCoords, setEndCoords] = useState(null);
  const [endResults, setEndResults] = useState([]);

  // Intermediate Stops State
  const [stops, setStops] = useState([]); // Array of { id, query, coords, results }

  const searchTimeoutRef = useRef(null);

  // Helper to add a new stop
  const addStop = () => {
    setStops([...stops, { id: Date.now(), query: '', coords: null, results: [] }]);
  };

  // Helper to remove a stop
  const removeStop = (id) => {
    const newStops = stops.filter(stop => stop.id !== id);
    setStops(newStops);
    // Trigger route update if we have start and end
    if (startCoords && endCoords) {
      const validStops = newStops.filter(s => s.coords).map(s => s.coords);
      onRouteRequest([startCoords, ...validStops, endCoords]);
    }
  };

  // Helper to update a stop's query
  const updateStopQuery = (id, query) => {
    const newStops = stops.map(stop =>
      stop.id === id ? { ...stop, query, coords: null } : stop
    );
    setStops(newStops);
    handleSearch(query, (results) => {
      setStops(prevStops => prevStops.map(s =>
        s.id === id ? { ...s, results } : s
      ));
    });
  };

  // Helper to select a stop result
  const selectStopResult = (id, result) => {
    const newStops = stops.map(stop =>
      stop.id === id ? { ...stop, query: result.label, coords: { lat: result.lat, lon: result.lon }, results: [] } : stop
    );
    setStops(newStops);

    // Trigger route update
    if (startCoords && endCoords) {
      const validStops = newStops.filter(s => s.coords).map(s => s.coords);
      // Check if all defined stops have coords
      const allStopsValid = newStops.every(s => s.coords);
      if (allStopsValid) {
        onRouteRequest([startCoords, ...validStops, endCoords]);
      }
    }
  };

  const handleSearch = (query, setResults) => {
    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    if (!query) {
      setResults([]);
      return;
    }

    searchTimeoutRef.current = setTimeout(async () => {
      const results = await searchLocation(query);
      setResults(results);
    }, 500);
  };

  // Search handlers for Start/End
  useEffect(() => {
    handleSearch(startQuery, setStartResults);
  }, [startQuery]);

  useEffect(() => {
    handleSearch(endQuery, setEndResults);
  }, [endQuery]);

  const handleSelectStart = (result) => {
    setStartQuery(result.label);
    setStartCoords({ lat: result.lat, lon: result.lon });
    setStartResults([]);
    checkRoute({ lat: result.lat, lon: result.lon }, endCoords, stops);
  };

  const handleSelectEnd = (result) => {
    setEndQuery(result.label);
    setEndCoords({ lat: result.lat, lon: result.lon });
    setEndResults([]);
    checkRoute(startCoords, { lat: result.lat, lon: result.lon }, stops);
  };

  const checkRoute = (start, end, currentStops) => {
    if (start && end) {
      const validStops = currentStops.filter(s => s.coords).map(s => s.coords);
      // Only route if all intermediate stops (that have queries) also have coords
      const allStopsValid = currentStops.every(s => !s.query || s.coords);

      if (allStopsValid) {
        const points = [start, ...validStops, end];
        console.log("BottomDrawer: Requesting route with points:", points);
        onRouteRequest(points);
      }
    }
  };

  const handleClear = () => {
    setStartQuery('');
    setStartCoords(null);
    setEndQuery('');
    setEndCoords(null);
    setStops([]);
    onClearRoute();
    setShowDirections(false);
  };

  const handleKeyDown = (e, type, stopId = null) => {
    if (e.key === 'Enter') {
      if (type === 'start' && startResults.length > 0) {
        handleSelectStart(startResults[0]);
      } else if (type === 'end' && endResults.length > 0) {
        handleSelectEnd(endResults[0]);
      } else if (type === 'stop' && stopId) {
        const stop = stops.find(s => s.id === stopId);
        if (stop && stop.results.length > 0) {
          selectStopResult(stopId, stop.results[0]);
        }
      }
    }
  };

  const formatInstruction = (text) => {
    return text.replace(/Head \w+ on/, 'Head on')
      .replace(/Turn \w+ onto/, (match) => match.includes('left') ? 'Turn left' : 'Turn right')
      .replace(/Arrive at .*/, 'Arrive at destination');
  };

  return (
    <div
      className={`fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-xl shadow-2xl transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] z-[1000] rounded-t-[2.5rem] flex flex-col border-t border-white/60 ${isOpen ? 'h-[85vh] md:h-auto md:max-h-[90vh]' : 'h-32'
        }`}
    >
      {/* Handle bar for dragging/tapping */}
      <div
        className="w-full flex justify-center pt-5 pb-3 cursor-pointer hover:opacity-70 transition-opacity shrink-0"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="w-14 h-1.5 bg-gray-300/80 rounded-full" />
      </div>

      <div className="px-6 pb-8 flex-1 flex flex-col min-h-0 relative">
        {/* Header */}
        <div className={`flex justify-between items-center mb-6 shrink-0 transition-opacity duration-300 ${!isOpen ? 'opacity-0 pointer-events-none absolute' : 'opacity-100'}`}>
          <div className="flex items-center gap-3">
            {showDirections && (
              <button
                onClick={() => setShowDirections(false)}
                className="p-2.5 -ml-2 text-gray-600 hover:bg-gray-100/80 rounded-full transition-all active:scale-95"
              >
                <ArrowLeft size={24} weight="bold" />
              </button>
            )}
            <h2 className="text-2xl font-bold text-gray-900 tracking-tight">
              {showDirections ? 'Directions' : 'Plan Journey'}
            </h2>
          </div>
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="p-2.5 text-gray-400 hover:text-gray-600 transition-colors bg-gray-50/50 rounded-full hover:bg-gray-100"
          >
            <CaretDown size={24} weight="bold" />
          </button>
        </div>

        {/* Main Content Area - Scrollable */}
        <div className={`flex-1 overflow-y-auto custom-scrollbar transition-all duration-300 ease-out ${isOpen ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 hidden'}`}>

          {!showDirections ? (
            /* Plan View */
            <div className="space-y-4 pb-4">
              {/* Start Input */}
              <div className="relative group">
                <div className="absolute left-4 top-4 text-emerald-500 transition-transform group-focus-within:scale-110 duration-300">
                  <MapPin size={22} weight="fill" />
                </div>
                <input
                  type="text"
                  value={startQuery}
                  onChange={(e) => {
                    setStartQuery(e.target.value);
                    setStartCoords(null);
                  }}
                  onKeyDown={(e) => handleKeyDown(e, 'start')}
                  placeholder="Start location"
                  className="w-full pl-14 pr-12 py-4 bg-gray-100/60 border-2 border-transparent rounded-2xl text-gray-900 placeholder-gray-500 focus:border-emerald-500/20 focus:bg-white focus:ring-0 transition-all font-medium text-lg"
                />
                {startQuery && (
                  <button
                    onClick={() => {
                      setStartQuery('');
                      setStartCoords(null);
                    }}
                    className="absolute right-4 top-4 text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-full hover:bg-gray-200/50"
                  >
                    <X size={18} weight="bold" />
                  </button>
                )}

                {/* Start Results Dropdown */}
                {startResults.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl z-50 overflow-hidden border border-gray-100 ring-1 ring-black/5 animate-slide-up">
                    {startResults.map((result, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleSelectStart(result)}
                        className="w-full text-left px-5 py-4 hover:bg-emerald-50/50 border-b border-gray-50 last:border-none text-sm text-gray-700 truncate transition-colors flex items-center gap-3 group/item"
                      >
                        <MapPin size={18} className="text-gray-400 group-hover/item:text-emerald-500 transition-colors" />
                        <span className="font-medium">{result.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Intermediate Stops */}
              {stops.map((stop, index) => (
                <div key={stop.id} className="relative group animate-slide-up">
                  <div className="absolute left-4 top-4 text-blue-500 transition-transform group-focus-within:scale-110 duration-300">
                    <MapPin size={22} weight="fill" />
                  </div>
                  <input
                    type="text"
                    value={stop.query}
                    onChange={(e) => updateStopQuery(stop.id, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(e, 'stop', stop.id)}
                    placeholder={`Stop ${index + 1}`}
                    className="w-full pl-14 pr-12 py-4 bg-gray-100/60 border-2 border-transparent rounded-2xl text-gray-900 placeholder-gray-500 focus:border-blue-500/20 focus:bg-white focus:ring-0 transition-all font-medium text-lg"
                  />
                  <button
                    onClick={() => removeStop(stop.id)}
                    className="absolute right-4 top-4 text-gray-400 hover:text-rose-500 transition-colors p-1 rounded-full hover:bg-gray-200/50"
                  >
                    <Trash size={18} weight="bold" />
                  </button>

                  {/* Stop Results Dropdown */}
                  {stop.results.length > 0 && (
                    <div className="absolute top-full left-0 right-0 mt-2 bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl z-50 overflow-hidden border border-gray-100 ring-1 ring-black/5 animate-slide-up">
                      {stop.results.map((result, idx) => (
                        <button
                          key={idx}
                          onClick={() => selectStopResult(stop.id, result)}
                          className="w-full text-left px-5 py-4 hover:bg-blue-50/50 border-b border-gray-50 last:border-none text-sm text-gray-700 truncate transition-colors flex items-center gap-3 group/item"
                        >
                          <MapPin size={18} className="text-gray-400 group-hover/item:text-blue-500 transition-colors" />
                          <span className="font-medium">{result.label}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {/* Add Stop Button */}
              <button
                onClick={addStop}
                className="w-full py-3 border-2 border-dashed border-gray-200 rounded-2xl text-gray-500 font-bold hover:border-blue-300 hover:text-blue-500 hover:bg-blue-50/30 transition-all flex items-center justify-center gap-2 text-sm"
              >
                <Plus size={16} weight="bold" />
                Add Stop
              </button>

              {/* End Input */}
              <div className="relative group">
                <div className="absolute left-4 top-4 text-rose-500 transition-transform group-focus-within:scale-110 duration-300">
                  <MapPin size={22} weight="fill" />
                </div>
                <input
                  type="text"
                  value={endQuery}
                  onChange={(e) => {
                    setEndQuery(e.target.value);
                    setEndCoords(null);
                  }}
                  onKeyDown={(e) => handleKeyDown(e, 'end')}
                  placeholder="Destination"
                  className="w-full pl-14 pr-12 py-4 bg-gray-100/60 border-2 border-transparent rounded-2xl text-gray-900 placeholder-gray-500 focus:border-rose-500/20 focus:bg-white focus:ring-0 transition-all font-medium text-lg"
                />
                {endQuery && (
                  <button
                    onClick={() => {
                      setEndQuery('');
                      setEndCoords(null);
                    }}
                    className="absolute right-4 top-4 text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-full hover:bg-gray-200/50"
                  >
                    <X size={18} weight="bold" />
                  </button>
                )}

                {/* End Results Dropdown */}
                {endResults.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl z-50 overflow-hidden border border-gray-100 ring-1 ring-black/5 animate-slide-up">
                    {endResults.map((result, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleSelectEnd(result)}
                        className="w-full text-left px-5 py-4 hover:bg-rose-50/50 border-b border-gray-50 last:border-none text-sm text-gray-700 truncate transition-colors flex items-center gap-3 group/item"
                      >
                        <MapPin size={18} className="text-gray-400 group-hover/item:text-rose-500 transition-colors" />
                        <span className="font-medium">{result.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Route Info Card */}
              {routeInfo && (
                <div className="bg-gradient-to-br from-blue-50 to-indigo-50/50 border border-blue-100 rounded-2xl p-5 transition-all hover:shadow-lg hover:shadow-blue-100/50 group">
                  <div className="flex items-center justify-between mb-5">
                    <div className="flex items-center gap-4">
                      <div className="bg-blue-600 p-3 rounded-xl text-white shadow-lg shadow-blue-500/30 group-hover:scale-110 transition-transform duration-300">
                        <CarProfile size={26} weight="fill" />
                      </div>
                      <div>
                        <p className="text-xs text-blue-600 font-bold uppercase tracking-wider mb-0.5">Distance</p>
                        <p className="text-2xl font-bold text-gray-900 tracking-tight">{routeInfo.distance}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-blue-600 font-bold uppercase tracking-wider mb-0.5">Est. Time</p>
                      <p className="text-2xl font-bold text-gray-900 tracking-tight">{routeInfo.duration}</p>
                    </div>
                  </div>

                  {/* Get Directions Button */}
                  <button
                    onClick={() => setShowDirections(true)}
                    className="w-full py-4 bg-gray-900 hover:bg-black text-white rounded-xl font-bold shadow-lg shadow-gray-200 hover:shadow-xl transition-all flex items-center justify-center gap-3 active:scale-[0.98] group/btn"
                  >
                    <List size={22} weight="bold" className="group-hover/btn:translate-x-0.5 transition-transform" />
                    View Turn-by-Turn
                  </button>
                </div>
              )}

              {/* Settings & Time */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50/80 p-4 rounded-2xl border border-gray-100 hover:bg-gray-50 transition-colors group hover:border-gray-200">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 block flex items-center gap-2 group-hover:text-gray-600 transition-colors">
                    <Clock size={14} weight="bold" /> Departure
                  </label>
                  <input
                    type="datetime-local"
                    value={selectedTime.toISOString().slice(0, 16)}
                    onChange={(e) => onTimeChange(new Date(e.target.value))}
                    className="w-full bg-transparent border-none p-0 text-sm font-bold text-gray-900 focus:ring-0 cursor-pointer"
                  />
                </div>

                <button
                  onClick={onToggleZone}
                  className={`p-4 rounded-2xl flex flex-col justify-center transition-all border relative overflow-hidden ${showCongestionZone
                    ? 'bg-rose-50 border-rose-200 text-rose-700 shadow-sm'
                    : 'bg-gray-50/80 border-gray-100 text-gray-500 hover:bg-gray-50 hover:border-gray-200'
                    }`}
                >
                  <div className={`absolute top-2 right-2 w-2 h-2 rounded-full ${showCongestionZone ? 'bg-rose-500 animate-pulse' : 'bg-gray-300'}`} />
                  <span className={`text-xs font-bold uppercase tracking-wider mb-1 flex items-center gap-2 ${showCongestionZone ? 'text-rose-600' : 'text-gray-400'}`}>
                    <Warning size={14} weight="bold" /> Congestion
                  </span>
                  <span className="text-sm font-bold">{showCongestionZone ? 'Avoid Zone' : 'Ignore Zone'}</span>
                </button>
              </div>

              {/* Charging Hours Info */}
              <div className="flex items-start gap-4 p-4 bg-amber-50 border border-amber-100 rounded-2xl text-amber-900 text-sm hover:bg-amber-50/80 transition-colors">
                <Clock size={20} weight="fill" className="mt-0.5 shrink-0 text-amber-500" />
                <div>
                  <p className="font-bold mb-0.5 text-amber-700">Charging Hours</p>
                  <p className="opacity-90 font-medium leading-relaxed">{chargingHours}</p>
                </div>
              </div>

              {/* Clear Button */}
              {(startCoords || endCoords || stops.length > 0) && (
                <button
                  onClick={handleClear}
                  className="w-full py-4 text-rose-500 font-bold hover:bg-rose-50 rounded-2xl transition-colors flex items-center justify-center gap-2 active:scale-[0.98]"
                >
                  <X size={18} weight="bold" />
                  Clear Route
                </button>
              )}
            </div>
          ) : (
            /* Directions View */
            <div className="space-y-0 relative pl-2 pb-4 animate-slide-up">
              {routeInfo && routeInfo.instructions ? (
                <>
                  {/* Timeline line */}
                  <div className="absolute left-[27px] top-6 bottom-6 w-0.5 bg-gray-100"></div>

                  {routeInfo.instructions.map((instr, idx) => {
                    // Check if this instruction is reaching a waypoint (but not the last one which is handled separately)
                    const isWaypoint = instr.type === 'WaypointReached' && idx < routeInfo.instructions.length - 1;
                    // Calculate stop number: count how many waypoints we've passed so far + 1
                    const stopNumber = routeInfo.instructions.slice(0, idx + 1).filter(i => i.type === 'WaypointReached').length;

                    if (isWaypoint) {
                      return (
                        <div key={idx} className="flex gap-5 relative py-5">
                          <div className="shrink-0 z-10 mt-1">
                            <div className="w-10 h-10 rounded-full bg-blue-500 border-4 border-white shadow-lg flex items-center justify-center text-white">
                              <span className="font-bold text-lg">{stopNumber}</span>
                            </div>
                          </div>
                          <div className="flex-1 pt-2">
                            <p className="text-gray-900 font-bold text-xl">Arrive at Stop {stopNumber}</p>
                            <p className="text-gray-400 font-medium text-sm mt-1">You have reached a waypoint</p>
                          </div>
                        </div>
                      );
                    }

                    return (
                      <div key={idx} className="flex gap-5 relative py-5 border-b border-gray-50 last:border-none group">
                        <div className="shrink-0 z-10 mt-1">
                          <div className="w-10 h-10 rounded-full bg-white border-2 border-blue-500 shadow-sm flex items-center justify-center text-blue-600 group-hover:scale-110 group-hover:border-blue-600 transition-all duration-300">
                            <NavigationArrow size={20} weight="bold" className={instr.type === 'Head' ? 'rotate-0' : ''} />
                          </div>
                        </div>
                        <div className="flex-1 pt-1">
                          <p className="text-gray-900 font-bold leading-snug text-lg group-hover:text-blue-700 transition-colors">{formatInstruction(instr.text)}</p>
                          <div className="flex gap-3 mt-2 text-xs text-gray-500 font-bold uppercase tracking-wide">
                            <span className="bg-gray-100 px-2.5 py-1 rounded-lg group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">{instr.distance > 1000 ? (instr.distance / 1000).toFixed(1) + ' km' : Math.round(instr.distance) + ' m'}</span>
                            {instr.time > 0 && (
                              <span className="bg-gray-100 px-2.5 py-1 rounded-lg group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">{Math.round(instr.time / 60)} min</span>
                            )}
                          </div>
                        </div>
                      </div>
                    )
                  })}

                  {/* End Point */}
                  <div className="flex gap-5 relative py-5">
                    <div className="shrink-0 z-10 mt-1">
                      <div className="w-10 h-10 rounded-full bg-rose-500 border-4 border-white shadow-lg flex items-center justify-center text-white animate-bounce">
                        <MapPin size={20} weight="fill" />
                      </div>
                    </div>
                    <div className="flex-1 pt-2">
                      <p className="text-gray-900 font-bold text-xl">Arrive at Destination</p>
                      <p className="text-gray-400 font-medium text-sm mt-1">You have reached your destination</p>
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-center py-12 text-gray-400">
                  <MagnifyingGlass size={48} className="mx-auto mb-4 opacity-20" />
                  <p className="font-medium">No directions available.</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Collapsed View Content */}
        {!isOpen && routeInfo && (
          <div className="flex items-center justify-between px-2 animate-slide-up absolute bottom-8 left-6 right-6">
            <div>
              <p className="text-xl font-bold text-gray-900">{routeInfo.duration}</p>
              <p className="text-sm text-gray-500 font-medium">{routeInfo.distance}</p>
            </div>
            <button
              onClick={() => {
                setIsOpen(true);
                setShowDirections(true);
              }}
              className="bg-gray-900 text-white px-6 py-3 rounded-full text-sm font-bold shadow-lg shadow-gray-300 flex items-center gap-2 hover:bg-black transition-all active:scale-95"
            >
              <List size={18} weight="bold" />
              Directions
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
