import React from 'react';
import { motion } from 'framer-motion';
import { MapPin, Navigation, ExternalLink, Maximize2, Car, Zap } from 'lucide-react';
import { STATIONS_DATA, getVehicleBayInfo } from '../../../data/initialData';

export default function StationsHUD({
  gpsStatus,
  selectedStationId,
  vehicles = [],
  selectedVehicleId,
  onSelectVehicle,
  onFindStations,
  onSelectStation,
  onResetOverview,
}) {
  const activeVehicle = vehicles.find((v) => v.id === selectedVehicleId) || vehicles[0];
  const activeBay = getVehicleBayInfo(activeVehicle);

  return (
    <div className="hud-layout pointer-events-none fixed inset-x-4 bottom-20 top-20 z-10 flex flex-col justify-between gap-3 lg:bottom-4 lg:flex-row lg:items-start">
      {/* LEFT PANEL: Vehicle Bay Selector, GPS & Station Cards */}
      <motion.aside
        initial={{ opacity: 0, x: -24 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -24 }}
        transition={{ duration: 0.28 }}
        className="hud-scroll pointer-events-auto flex max-h-[46vh] w-full flex-col gap-3 overflow-y-auto rounded-2xl border border-slate-200/80 bg-white/75 p-4 shadow-lg backdrop-blur-xl lg:max-h-[calc(100vh-6.5rem)] lg:w-96"
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-extrabold text-slate-900">Charging Stations Hub</h2>
            <p className="text-[11px] font-medium text-slate-500">
              Select a vehicle or hub to inspect 3D bays
            </p>
          </div>
          {selectedStationId && (
            <button
              onClick={onResetOverview}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 shadow-sm hover:bg-slate-50"
            >
              <Maximize2 className="h-3 w-3" />
              Overview
            </button>
          )}
        </div>

        {/* Vehicle Selector & Exact Assigned Bay + Live Charge Rate */}
        {vehicles.length > 0 && (
          <div className="rounded-xl border border-emerald-200/90 bg-emerald-50/60 p-3">
            <label className="mb-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700">
              <Car className="h-3 w-3" />
              Inspect Vehicle Parking Bay
            </label>
            <select
              value={selectedVehicleId || ''}
              onChange={(e) => onSelectVehicle?.(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-800 outline-none focus:border-emerald-500"
            >
              {vehicles.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.id} · {v.owner} ({v.model})
                </option>
              ))}
            </select>

            {activeVehicle && (
              <div className="mt-2 grid grid-cols-3 gap-1.5 text-center">
                <div className="col-span-2 rounded-lg bg-white/90 px-2 py-1.5 text-left">
                  <div className="text-[9px] font-bold uppercase text-slate-400">Assigned Hub & Bay</div>
                  <div className="truncate text-[11px] font-extrabold text-slate-900">
                    {activeBay.hubLabel} · {activeBay.bayCode}
                  </div>
                </div>
                <div className="rounded-lg bg-white/90 px-2 py-1.5">
                  <div className="flex items-center justify-center gap-0.5 text-[9px] font-bold uppercase text-slate-400">
                    <Zap className="h-2.5 w-2.5 text-sky-600" />
                    Rate · SoC
                  </div>
                  <div className="font-mono text-[11px] font-extrabold text-sky-600">
                    {activeVehicle.chargeRate}kW · {activeVehicle.soc}%
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* GPS Location Banner */}
        <div className="rounded-xl border border-sky-200/80 bg-sky-50/75 p-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-xs font-bold text-slate-900">GPS Location Acquired</div>
              <div className="mt-0.5 text-[11px] text-slate-600">
                Chennai, TN — 13.0827° N, 80.2707° E
              </div>
              <div className="mt-1.5 flex items-center gap-1.5 text-[11px] font-semibold">
                <span
                  className={`h-2 w-2 rounded-full ${
                    gpsStatus === 'found'
                      ? 'bg-emerald-500'
                      : gpsStatus === 'scanning'
                      ? 'animate-ping bg-amber-500'
                      : 'bg-amber-400'
                  }`}
                />
                <span className="text-slate-700">
                  {gpsStatus === 'found'
                    ? '3 stations found nearby'
                    : gpsStatus === 'scanning'
                    ? 'Scanning… 0.8 km radius'
                    : 'Ready to locate nearest stations'}
                </span>
              </div>
            </div>
            <button
              onClick={onFindStations}
              className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-sky-600 px-2.5 py-1.5 text-[11px] font-bold text-white shadow-sm transition hover:bg-sky-700"
            >
              <MapPin className="h-3 w-3" />
              Find Nearest
            </button>
          </div>
        </div>

        {/* 3 Station Cards */}
        <div className="flex flex-col gap-2.5">
          {STATIONS_DATA.map((st) => {
            const isSelected = selectedStationId === st.id;
            const parkedHere = vehicles.filter((v, idx) => getVehicleBayInfo(v, idx).stationId === st.id);
            return (
              <div
                key={st.id}
                className={`rounded-xl border p-3 shadow-sm transition-all ${
                  isSelected
                    ? 'border-emerald-400 bg-white ring-2 ring-emerald-500/20'
                    : 'border-slate-200/90 bg-white/85'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-xs font-extrabold text-slate-900">{st.name}</div>
                    <div className="text-[11px] text-slate-500">
                      {st.distanceKm} km away · {st.type}
                    </div>
                    {st.coordsLabel && (
                      <div className="mt-0.5 font-mono text-[10px] font-medium text-slate-400">
                        {st.coordsLabel}
                      </div>
                    )}
                  </div>
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-emerald-500 font-mono text-[11px] font-extrabold text-emerald-700">
                    {st.score}%
                  </div>
                </div>

                {parkedHere.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {parkedHere.map((pv) => {
                      const b = getVehicleBayInfo(pv);
                      return (
                        <button
                          key={pv.id}
                          onClick={() => onSelectVehicle?.(pv.id)}
                          className={`rounded-md px-2 py-0.5 text-[10px] font-bold transition ${
                            pv.id === selectedVehicleId
                              ? 'bg-sky-600 text-white'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          {b.bayCode}: {pv.owner} ({pv.chargeRate} kW)
                        </button>
                      );
                    })}
                  </div>
                )}

                <div className="mt-2.5 grid grid-cols-4 gap-1.5 text-center">
                  <div className="rounded-lg bg-slate-50 p-1.5">
                    <div className="text-[9px] font-semibold uppercase text-slate-400">Free</div>
                    <div className="font-mono text-xs font-extrabold text-emerald-600">
                      {st.freeChargers}
                    </div>
                  </div>
                  <div className="rounded-lg bg-slate-50 p-1.5">
                    <div className="text-[9px] font-semibold uppercase text-slate-400">Queue</div>
                    <div className="font-mono text-xs font-extrabold text-slate-800">
                      {st.queue} EVs
                    </div>
                  </div>
                  <div className="rounded-lg bg-slate-50 p-1.5">
                    <div className="text-[9px] font-semibold uppercase text-slate-400">Power</div>
                    <div className="font-mono text-xs font-extrabold text-sky-600">
                      {st.maxPowerKw}kW
                    </div>
                  </div>
                  <div className="rounded-lg bg-slate-50 p-1.5">
                    <div className="text-[9px] font-semibold uppercase text-slate-400">Wait</div>
                    <div className="font-mono text-xs font-extrabold text-slate-800">
                      {st.avgWaitMin}m
                    </div>
                  </div>
                </div>

                <div className="mt-2.5 flex items-center justify-between gap-2">
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      st.badgeTone === 'emerald'
                        ? 'bg-emerald-50 text-emerald-700'
                        : st.badgeTone === 'blue'
                        ? 'bg-sky-50 text-sky-700'
                        : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    {st.badge}
                  </span>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => onSelectStation(st)}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1 text-[11px] font-bold text-white transition hover:bg-slate-800"
                    >
                      <Navigation className="h-3 w-3 text-emerald-400" />
                      Select Station
                    </button>
                    <button
                      onClick={() =>
                        window.open(
                          `https://www.google.com/maps/search/${encodeURIComponent(st.mapsQuery)}`,
                          '_blank',
                          'noopener'
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 transition hover:bg-slate-50"
                    >
                      <ExternalLink className="h-3 w-3" />
                      Maps
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </motion.aside>
    </div>
  );
}
