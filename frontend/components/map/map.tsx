'use client';

import mapboxgl from 'mapbox-gl';
import { data } from '@/lib/data';
import { RoomMarker } from '@/components/map/room-marker';
import { UserMarker } from '@/components/map/user-marker';
import { useEffect, useRef, useState } from 'react';
import 'mapbox-gl/dist/mapbox-gl.css';

export function Map() {
  const mapRef = useRef<any>(null);
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const [map, setMap] = useState<mapboxgl.Map | null>(null);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    const token = process.env.NEXT_PUBLIC_MAP_TOKEN;
    if (!token) {
      console.error('NEXT_PUBLIC_MAP_TOKEN is not configured.');
      return;
    }

    mapboxgl.accessToken = token;

    if (mapRef.current) {
      mapRef.current.remove();
    }

    mapRef.current = new mapboxgl.Map({
      container: mapContainerRef.current,
      center: [-74.072, 4.711],
      zoom: 14,
      pitch: 45,
      style: 'mapbox://styles/mapbox/dark-v11',
    });

    mapRef.current.on('load', () => {
      setMap(mapRef.current);
    });

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  return (
    <div
      id="container-map"
      ref={mapContainerRef}
      className="absolute inset-0 w-full h-full"
    >
      {map &&
        data.users.map((u) => (
          <UserMarker
            key={u.id}
            map={map}
            lngLat={[u.lng, u.lat]}
            name={u.name}
          />
        ))}
      {map &&
        data.rooms.map((r) => (
          <RoomMarker
            key={r.id}
            map={map}
            lngLat={[r.lng, r.lat]}
            name={r.name}
          />
        ))}
    </div>
  );
}
