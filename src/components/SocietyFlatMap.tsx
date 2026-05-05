'use client';

import { useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { SaleDeal } from '@/lib/types';
import { buildFlatMapMarkers, wingColor, type FlatMapMarker } from '@/lib/mapMarkers';
import { resolveSocietyMapCenter } from '@/lib/societyMapCenter';
import { MapPin, Layers, Info } from 'lucide-react';

function FitBounds({ markers }: { markers: FlatMapMarker[] }) {
  const map = useMap();
  useEffect(() => {
    if (markers.length === 0) return;
    if (markers.length === 1) {
      map.setView([markers[0].lat, markers[0].lng], 17);
      return;
    }
    const pts = markers.map((m) => L.latLng(m.lat, m.lng));
    map.fitBounds(L.latLngBounds(pts), { padding: [48, 48], maxZoom: 17 });
  }, [map, markers]);
  return null;
}

interface SocietyFlatMapProps {
  societySlug: string;
  societyName: string;
  latitude: number;
  longitude: number;
  deals: SaleDeal[];
}

export default function SocietyFlatMap({
  societySlug,
  societyName,
  latitude,
  longitude,
  deals,
}: SocietyFlatMapProps) {
  const mapCtx = useMemo(
    () => ({ slug: societySlug, name: societyName, latitude, longitude }),
    [societySlug, societyName, latitude, longitude],
  );

  const resolved = useMemo(() => resolveSocietyMapCenter(mapCtx), [mapCtx]);

  const markers = useMemo(() => buildFlatMapMarkers(deals, mapCtx), [deals, mapCtx]);

  const center = useMemo(
    () => [resolved.lat, resolved.lng] as [number, number],
    [resolved.lat, resolved.lng],
  );

  const locationNote =
    resolved.source === 'known-project'
      ? 'Map pin is set to the Kumar Park Infinia project location (Gurudatta Nagar / Pune–Solapur Highway side). Circle markers are still spread for readability.'
      : resolved.source === 'society'
        ? 'Using latitude and longitude saved for this society.'
        : 'No coordinates on file — using an approximate point in Fursungi. Add lat/lng to the society or upload under a recognized name for a precise pin.';

  const wings = useMemo(() => {
    const u = new Set<string>();
    for (const m of markers) {
      if (m.wing && m.wing !== '—') u.add(m.wing);
    }
    return Array.from(u).sort();
  }, [markers]);

  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 border-b border-slate-100 bg-slate-50/80">
        <div className="flex items-start gap-2">
          <div className="mt-0.5 w-9 h-9 rounded-lg bg-teal-50 flex items-center justify-center flex-shrink-0">
            <MapPin className="h-5 w-5 text-teal-600" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Flat map</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Demo layout: markers are placed around the society location for visualization. Upload a site plan
              later to pin units to real positions.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-600">
          <Layers className="h-3.5 w-3.5 text-slate-400" />
          <span>
            {markers.length} point{markers.length !== 1 ? 's' : ''}
            {deals.length === 0 ? ' (sample data)' : ''}
          </span>
        </div>
      </div>

      <div className="relative">
        <MapContainer
          center={center}
          zoom={resolved.source === 'known-project' ? 17 : 16}
          scrollWheelZoom
          className="h-[min(52vh,440px)] w-full z-0 [&_.leaflet-control-attribution]:text-[10px]"
          aria-label={`Map of ${societyName}`}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <FitBounds markers={markers} />
          {markers.map((m) => {
            const stroke = wingColor(m.wing);
            return (
              <CircleMarker
                key={m.id}
                center={[m.lat, m.lng]}
                radius={9}
                pathOptions={{
                  color: stroke,
                  fillColor: stroke,
                  fillOpacity: 0.88,
                  weight: 2,
                }}
              >
                <Popup>
                  <div className="text-sm min-w-[160px]">
                    <p className="font-semibold text-slate-900">
                      {m.flat !== '—' ? `Flat ${m.flat}` : 'Unit'}
                    </p>
                    <p className="text-xs text-slate-600 mt-1">
                      Wing <span className="font-medium">{m.wing}</span>
                      {m.floor !== '—' && (
                        <>
                          {' · '}
                          Floor {m.floor}
                        </>
                      )}
                    </p>
                    <p className="text-xs mt-2 text-slate-700">
                      {m.areaLabel} · {m.priceLabel}
                    </p>
                    {m.kind === 'demo' && (
                      <p className="text-[10px] text-amber-700 mt-2 pt-2 border-t border-slate-100">
                        Sample marker (no deals loaded)
                      </p>
                    )}
                  </div>
                </Popup>
              </CircleMarker>
            );
          })}
        </MapContainer>

        {wings.length > 0 && (
          <div className="absolute bottom-3 left-3 right-3 sm:right-auto z-[400] flex flex-wrap gap-2">
            {wings.slice(0, 8).map((w) => (
              <span
                key={w}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/95 backdrop-blur px-2.5 py-1 text-[11px] font-medium border border-slate-200 shadow-sm"
              >
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: wingColor(w) }}
                />
                {w}
              </span>
            ))}
            {wings.length > 8 && (
              <span className="text-[11px] text-slate-500 py-1 px-2">+{wings.length - 8} more</span>
            )}
          </div>
        )}
      </div>

      <div className="flex items-start gap-2 px-4 py-3 bg-teal-50/50 border-t border-teal-100/80">
        <Info className="h-4 w-4 text-teal-600 flex-shrink-0 mt-0.5" />
        <p className="text-xs text-teal-900/90 leading-relaxed">{locationNote}</p>
      </div>
    </div>
  );
}
