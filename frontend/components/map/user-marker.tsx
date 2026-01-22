'use client';

import { useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import mapboxgl from 'mapbox-gl';
import { Button } from '@/components/ui/button';
import { UserIcon } from 'lucide-react';

interface Props {
  map: mapboxgl.Map;
  lngLat: [number, number];
  name: string;
}

export function UserMarker({ map, lngLat, name }: Props) {
  const el = useMemo(() => document.createElement('div'), []);

  useEffect(() => {
    const marker = new mapboxgl.Marker({ element: el })
      .setLngLat(lngLat)
      .addTo(map);

    return () => {
      marker.remove();
    };
  }, [map, lngLat, el]);

  const handleClick = () => {
    map.flyTo({
      center: lngLat,
      zoom: 17,
    });
  };

  return createPortal(
    <Button onClick={handleClick}>
      <UserIcon className="size-4" />
      {name}
    </Button>,
    el,
  );
}
