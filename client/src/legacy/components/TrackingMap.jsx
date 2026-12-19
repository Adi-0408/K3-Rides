import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';

const TrackingMap = ({
  pickupCoords = { lat: 19.0760, lng: 72.8777 },
  deliveryCoords = { lat: 18.5204, lng: 73.8567 },
  currentCoords = { lat: 18.8, lng: 73.2 },
  pickupName = 'Pickup Location',
  deliveryName = 'Delivery Location',
  truckReg = 'MH-04-KT-2026',
  truckLocationName = 'In Transit Corridor',
}) => {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const truckMarkerRef = useRef(null);
  const animFrameRef = useRef(null);
  const [isLiveAnimating, setIsLiveAnimating] = useState(true);

  useEffect(() => {
    if (!mapRef.current) return;

    const pickup = [pickupCoords.lat || 19.0760, pickupCoords.lng || 72.8777];
    const delivery = [deliveryCoords.lat || 18.5204, deliveryCoords.lng || 73.8567];
    const baseCurrent = [currentCoords.lat || 18.8, currentCoords.lng || 73.2];

    // Initialize map if not yet created
    if (!mapInstanceRef.current) {
      const map = L.map(mapRef.current, {
        scrollWheelZoom: false,
      }).setView(baseCurrent, 9);

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(map);

      mapInstanceRef.current = map;
    }

    const map = mapInstanceRef.current;

    // Clear previous markers & layers (except base tile layer)
    map.eachLayer((layer) => {
      if (layer instanceof L.Marker || layer instanceof L.Polyline) {
        map.removeLayer(layer);
      }
    });

    // Custom truck icon with live radar pulse ring
    const createTruckIcon = (headingDeg = 135) =>
      L.divIcon({
        className: 'custom-truck-animated-marker',
        html: `
          <div style="position: relative; width: 44px; height: 44px; display: flex; align-items: center; justify-content: center; transform: translate(-50%, -50%);">
            <!-- Radar wave pulse -->
            <div style="position: absolute; inset: -4px; border-radius: 50%; background: rgba(214, 0, 0, 0.4); animation: pulse 1.8s cubic-bezier(0, 0.2, 0.8, 1) infinite;"></div>
            <div style="position: absolute; inset: -12px; border-radius: 50%; border: 2px solid rgba(214, 0, 0, 0.6); animation: ping 2s cubic-bezier(0, 0, 0.2, 1) infinite;"></div>
            
            <!-- Truck Icon Body -->
            <div style="background-color: #D60000; width: 42px; height: 42px; border-radius: 50%; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 16px rgba(245,166,35,0.6); border: 3px solid #ffffff; z-index: 10;">
              <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/>
                <path d="M15 18H9"/>
                <path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/>
                <circle cx="17" cy="18.5" r="2.5"/>
                <circle cx="7" cy="18.5" r="2.5"/>
              </svg>
            </div>
          </div>
        `,
        iconSize: [44, 44],
        iconAnchor: [0, 0],
      });

    // Pickup flag icon
    const pickupIcon = L.divIcon({
      className: 'custom-pickup-marker',
      html: `
        <div style="background-color: #0B2545; width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center; box-shadow: 0 3px 12px rgba(11,37,69,0.5); border: 2.5px solid #ffffff; transform: translate(-50%, -50%);">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#D60000" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
            <circle cx="12" cy="10" r="3"/>
          </svg>
        </div>
      `,
      iconSize: [36, 36],
      iconAnchor: [0, 0],
    });

    // Delivery destination icon
    const deliveryIcon = L.divIcon({
      className: 'custom-delivery-marker',
      html: `
        <div style="background-color: #10B981; width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center; box-shadow: 0 3px 12px rgba(16,185,129,0.5); border: 2.5px solid #ffffff; transform: translate(-50%, -50%);">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="m9 11 3 3L22 4"/>
            <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
          </svg>
        </div>
      `,
      iconSize: [36, 36],
      iconAnchor: [0, 0],
    });

    // Intermediate waypoints for realistic highway curve
    const midLat = (pickup[0] + delivery[0]) / 2 + 0.05;
    const midLng = (pickup[1] + delivery[1]) / 2 - 0.04;
    const routeCoords = [pickup, [midLat, midLng], delivery];

    // Add Base static route background line
    L.polyline(routeCoords, {
      color: '#CBD5E1',
      weight: 6,
      opacity: 0.6,
      lineCap: 'round',
    }).addTo(map);

    // Add Animated Highway Telematics Flow Line
    const animatedLine = L.polyline(routeCoords, {
      color: '#D60000',
      weight: 5,
      opacity: 0.95,
      className: 'route-animated-path',
      lineCap: 'round',
    }).addTo(map);

    // Add Pickup & Delivery Markers
    L.marker(pickup, { icon: pickupIcon })
      .bindPopup(`<div style="font-size:12px; font-family:sans-serif;"><b>Pickup Point:</b><br/>${pickupName}</div>`)
      .addTo(map);

    L.marker(delivery, { icon: deliveryIcon })
      .bindPopup(`<div style="font-size:12px; font-family:sans-serif;"><b style="color:#10B981;">Destination Point:</b><br/>${deliveryName}</div>`)
      .addTo(map);

    // Initial Truck Marker
    const truckMarker = L.marker(baseCurrent, { icon: createTruckIcon() })
      .bindPopup(
        `<div style="font-size:12px; font-family:sans-serif;">
          <b style="color:#D60000;">Live Highway Telematics Active</b><br/>
          <b>${truckReg}</b><br/>
          <span style="color:#64748b;">${truckLocationName}</span>
        </div>`
      )
      .addTo(map);

    truckMarkerRef.current = truckMarker;

    // Fit bounds to include route
    const bounds = L.latLngBounds(routeCoords);
    map.fitBounds(bounds, { padding: [50, 50], maxZoom: 14 });

    // Live continuous truck movement along highway segment
    let progress = 0.45; // Start around midway
    let forward = true;
    let lastTime = performance.now();

    const animateMovement = (time) => {
      const delta = (time - lastTime) / 1000;
      lastTime = time;

      // Move slowly and smoothly back and forth around live position to show active tracking motion
      const speed = 0.025; // 2.5% per second
      if (forward) {
        progress += speed * delta;
        if (progress >= 0.72) forward = false;
      } else {
        progress -= speed * delta;
        if (progress <= 0.38) forward = true;
      }

      // Linear interpolation along 3-point route
      let currentLat, currentLng;
      if (progress <= 0.5) {
        const segT = progress / 0.5;
        currentLat = pickup[0] + (midLat - pickup[0]) * segT;
        currentLng = pickup[1] + (midLng - pickup[1]) * segT;
      } else {
        const segT = (progress - 0.5) / 0.5;
        currentLat = midLat + (delivery[0] - midLat) * segT;
        currentLng = midLng + (delivery[1] - midLng) * segT;
      }

      if (truckMarkerRef.current) {
        truckMarkerRef.current.setLatLng([currentLat, currentLng]);
      }

      animFrameRef.current = requestAnimationFrame(animateMovement);
    };

    animFrameRef.current = requestAnimationFrame(animateMovement);

    return () => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
    };
  }, [pickupCoords, deliveryCoords, currentCoords, pickupName, deliveryName, truckReg, truckLocationName]);

  return (
    <div className="relative w-full h-[400px] md:h-[500px] rounded-3xl overflow-hidden border border-softBlue shadow-soft">
      <div ref={mapRef} className="w-full h-full" />

      {/* Floating Info Overlay with Live Pulse */}
      <div className="absolute top-4 right-4 z-[1000] bg-white/95 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-softBlue shadow-md flex items-center gap-2.5 animate-fade-left">
        <span className="relative flex h-3 w-3">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
        </span>
        <div className="text-left">
          <p className="text-[11px] font-bold text-darkNavy leading-tight">Live GPS Telematics Active</p>
          <p className="text-[9px] text-slate-400">Carrier Moving • 58 km/h</p>
        </div>
      </div>
    </div>
  );
};

export default TrackingMap;
