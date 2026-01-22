'use client';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { fetchToken } from '@/lib/livekit';
import { useUserStore } from '@/store/user.store';
import {
  LiveKitRoom,
  LocalUserChoices,
  PreJoin,
  VideoConference,
} from '@livekit/components-react';
import { AlertCircle, Loader2, Users } from 'lucide-react';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function RoomPage() {
  const { identity, setIdentity, config, setConfig } = useUserStore((s) => s);
  const { roomName } = useParams();
  const router = useRouter();
  const [token, setToken] = useState<string | undefined>(undefined);
  const [error, setError] = useState<string | undefined>(undefined);
  const [join, setJoin] = useState<boolean>(false);
  const [isConnecting, setIsConnecting] = useState(false);

  useEffect(() => {}, []);

  useEffect(() => {
    const loadToken = async () => {
      if (!roomName || typeof roomName !== 'string') return;

      setIsConnecting(true);
      setError(undefined);
      try {
        const roomToken = await fetchToken(roomName, identity);
        setToken(roomToken);
      } catch (err) {
        console.error('Error generating token:', err);
        setError((err as Error).message || 'Error al generar token');
      } finally {
        setIsConnecting(false);
      }
    };

    loadToken();
  }, [roomName, identity]);

  const handleDisconnect = () => {
    router.push('/');
  };

  const handleRetry = async () => {
    if (!roomName || typeof roomName !== 'string') return;
    setIsConnecting(true);
    setError(undefined);
    try {
      const roomToken = await fetchToken(roomName, identity);
      setToken(roomToken);
    } catch (err) {
      console.error('Error generating token:', err);
      setError((err as Error).message || 'Error al generar token');
    } finally {
      setIsConnecting(false);
    }
  };

  const handleJoin = (e: LocalUserChoices) => {
    setIdentity(e.username);
    setConfig({
      video: e.videoEnabled,
      audio: e.audioEnabled,
      videoDevice: e.videoDeviceId,
      audioDevice: e.audioDeviceId,
    });
    setJoin(true);
  };

  const wsUrl = process.env.NEXT_PUBLIC_LIVEKIT_URL;

  if (!wsUrl) {
    return (
      <div className="flex items-center justify-center h-full w-full p-4">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <AlertCircle className="size-5" />
              Error de configuración
            </CardTitle>
            <CardDescription>
              La URL del servidor LiveKit no está configurada
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => router.push('/')} className="w-full">
              Volver al inicio
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isConnecting || !token) {
    return (
      <div className="flex items-center justify-center h-full w-full p-4">
        <Card className="max-w-md">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center justify-center space-y-4">
              <Loader2 className="size-8 animate-spin text-primary" />
              <div className="text-center space-y-2">
                <CardTitle>Conectando a la sala...</CardTitle>
                <CardDescription className="flex items-center justify-center gap-2">
                  <Users className="size-4" />
                  {roomName}
                </CardDescription>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-full w-full p-4">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <AlertCircle className="size-5" />
              Error
            </CardTitle>
            <CardDescription>{error}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button onClick={() => router.push('/')} className="w-full">
              Volver al inicio
            </Button>
            <Button variant="outline" onClick={handleRetry} className="w-full">
              Reintentar
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <LiveKitRoom
      video={config.video}
      audio={config.audio}
      token={token}
      serverUrl={wsUrl}
      connect={true}
      onDisconnected={handleDisconnect}
      className="flex flex-col h-full w-full overflow-hidden flex-1"
      options={{
        adaptiveStream: true,
        dynacast: true,
      }}
      data-lk-theme="default"
    >
      {!join ? (
        <PreJoin onSubmit={handleJoin} />
      ) : (
        <main className="flex flex-col overflow-hidden flex-1">
          <VideoConference />
        </main>
      )}
    </LiveKitRoom>
  );
}
