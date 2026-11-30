"use client";

import { useEffect } from "react";
import L from "leaflet";

import { MapContainer, TileLayer, Marker, useMap } from "react-leaflet";

import "leaflet/dist/leaflet.css";
import MapButton from "./MapButton";
import { useGeolocation } from "../_hooks/useGeolocation";

// Escape HTML to prevent unsafe marker labels
const escapeHtml = (s = "") =>
  String(s).replace(
    /[&<>"']/g,
    (c) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[c],
  );

// Custom SVG pin
const pinSvg = (w, h, fill) => `
  <svg width="${w}" height="${h}" viewBox="0 0 24 32"
    style="display:block;filter:drop-shadow(0 2px 3px rgba(0,0,0,.35))">
    <path d="M12 0C5.4 0 0 5.4 0 12c0 9 12 20 12 20s12-11 12-20C24 5.4 18.6 0 12 0z"
      fill="${fill}"/>
    <circle cx="12" cy="12" r="4.5" fill="#fff"/>
  </svg>
`;

const labelStyle =
  "position:absolute;left:30px;top:-2px;white-space:nowrap;background:#fff;border-radius:10px;" +
  "padding:6px 10px;box-shadow:0 4px 14px rgba(0,0,0,.18);font:600 12px/1.3 system-ui,sans-serif;color:#1f2937;";

// Market marker icon
function marketIcon(name, km) {
  return L.divIcon({
    className: "",
    iconSize: [0, 0],
    html: `
      <div style="position:relative;transform:translate(-50%,-100%)">
        ${pinSvg(28, 38, "#0f5132")}
        <div style="${labelStyle}">
          ${escapeHtml(name)}
          <div style="font-weight:500;color:#4b5563">${km ?? ""} km</div>
        </div>
      </div>
    `,
  });
}

// User marker icon
const userIcon = L.divIcon({
  className: "",
  iconSize: [0, 0],
  html: `
    <div style="position:relative;transform:translate(-50%,-100%)">
      <div style="position:absolute;left:50%;bottom:58px;transform:translateX(-50%);
        background:#fff;color:#2563eb;font:700 12px system-ui,sans-serif;
        padding:3px 14px;border-radius:999px;box-shadow:0 4px 14px rgba(0,0,0,.18)">
        You
      </div>
      ${pinSvg(38, 52, "#064e3b")}
    </div>
  `,
});

// Automatically fit map to all markers
function FitBounds({ markers, user }) {
  const map = useMap();

  useEffect(() => {
    const points = (markers || [])
      .filter(
        (m) => Number.isFinite(Number(m.lat)) && Number.isFinite(Number(m.lng)),
      )
      .map((m) => [Number(m.lat), Number(m.lng)]);

    if (user?.lat != null && user?.lng != null) {
      points.push([Number(user.lat), Number(user.lng)]);
    }

    if (points.length > 0) {
      map.fitBounds(points, {
        padding: [40, 40],
        maxZoom: 13,
      });
    }
  }, [markers, user, map]);

  return null;
}

// Recenter map when user's location changes
function RecenterMap({ position }) {
  const map = useMap();

  useEffect(() => {
    if (!position) return;

    map.setView([position.lat, position.lng], 13, { animate: true });
  }, [position, map]);

  return null;
}

export default function MarketMap({ markers = [], user }) {
  const { getPosition, position, isLoading, error } = useGeolocation();

  const initialCenter = [
    Number(user?.lat) || 31.1471,
    Number(user?.lng) || 75.3412,
  ];

  if (isLoading) {
    return (
      <div className="h-full w-full animate-pulse rounded-xl bg-gradient-to-br from-gray-200 via-gray-100 to-gray-300" />
    );
  }

  return (
    <div className="relative h-full w-full">
      <MapContainer
        center={initialCenter}
        zoom={10}
        scrollWheelZoom
        style={{
          height: "100%",
          width: "100%",
        }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <FitBounds markers={markers} user={user} />

        <RecenterMap position={position} />

        {/* Market markers */}
        {markers
          .filter(
            (m) =>
              Number.isFinite(Number(m.lat)) && Number.isFinite(Number(m.lng)),
          )
          .map((marker, index) => (
            <Marker
              key={marker.id ?? index}
              position={[Number(marker.lat), Number(marker.lng)]}
              icon={marketIcon(marker.name, marker.km)}
            />
          ))}

        {/* User marker */}
        {(position || user) && (
          <Marker
            position={[
              Number(position?.lat ?? user?.lat),
              Number(position?.lng ?? user?.lng),
            ]}
            icon={userIcon}
            zIndexOffset={1000}
          />
        )}
      </MapContainer>

      {/* Location button */}
      {!position && (
        <div className="absolute bottom-5 left-1/2 z-[1000] -translate-x-1/2">
          <MapButton styleClass="position" fn={getPosition}>
            Use Your Location
          </MapButton>
        </div>
      )}

      {error && (
        <p className="absolute bottom-2 left-2 z-[1000] rounded bg-white p-2 text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
