export const data = {
  users: [
    {
      id: 'u1',
      name: 'user 1',
      lat: 4.711,
      lng: -74.072,
      isSpeaking: true,
    },
    {
      id: 'u2',
      name: 'user 2',
      lat: 4.811,
      lng: -74.072,
      isSpeaking: true,
    },
  ],
  rooms: [
    {
      id: 'r1',
      name: 'Room 1',
      lat: 4.712,
      lng: -74.071,
      radius: 50,
      active: true,
    },
  ],
};

export const usersGeoJSON = {
  type: 'FeatureCollection',
  features: data.users.map((u: any) => ({
    type: 'Feature',
    geometry: {
      type: 'Point',
      coordinates: [u.lng, u.lat],
    },
    properties: {
      id: u.id,
      isSpeaking: u.isSpeaking,
    },
  })),
};
