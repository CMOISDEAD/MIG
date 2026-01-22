'use client';

import { useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import mapboxgl from 'mapbox-gl';
import { Button } from '@/components/ui/button';
import { NfcIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface Props {
  map: mapboxgl.Map;
  lngLat: [number, number];
  name: string;
}

export function RoomMarker({ map, lngLat, name }: Props) {
  const el = useMemo(() => document.createElement('div'), []);
  const router = useRouter();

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

    setTimeout(() => {
      router.push(`/room/${name}`);
    }, 500);
  };

  return createPortal(
    <Button onClick={handleClick}>
      <NfcIcon className="size-4" />
      {name}
    </Button>,
    el,
  );
}
