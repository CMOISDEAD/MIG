const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

export async function fetchLiveKitToken(
  roomName: string,
  participantName: string,
) {
  const response = await fetch(`${API_URL}/rooms/generate-token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ roomName, participantName }),
  });

  if (!response.ok) throw new Error('Error al obtener token');
  const data = await response.json();
  return data.token;
}
