import { AlertTriangle, X } from 'lucide-react';
import { chargingSchedule } from '../data/congestionZone';

export default function ChargeAlert({ show, onDismiss, chargingHours }) {
    if (!show) return null;

    return (
        <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-[1000] w-11/12 max-w-md">
            <div className="bg-danger text-white rounded-lg shadow-2xl p-4 flex items-start gap-3 animate-slide-down">
                <AlertTriangle className="w-6 h-6 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                    <h3 className="font-semibold text-lg mb-1">Congestion Charge Applies</h3>
                    <p className="text-sm opacity-90">
                        Your route passes through the congestion zone during charging hours.
                    </p>
                    <p className="text-sm font-medium mt-2">
                        Charge: £{chargingSchedule.charge} • {chargingHours}
                    </p>
                </div>
                <button
                    onClick={onDismiss}
                    className="flex-shrink-0 hover:bg-white/20 rounded p-1 transition-colors"
                    aria-label="Dismiss alert"
                >
                    <X className="w-5 h-5" />
                </button>
            </div>
        </div>
    );
}
