import { useEffect, useState } from 'react';
import { Car, X, Clock, MapPin, Activity, AlertTriangle } from 'lucide-react';
import { Alert, AlertDescription } from './ui/alert';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import type { AccidentNotification } from '../hooks/useWebSocket';

interface NotificationToast {
  id: string;
  notification: AccidentNotification;
  timestamp: Date;
}

interface RealTimeNotificationsProps {
  notifications: NotificationToast[];
  onDismiss: (id: string) => void;
  onViewDetails: (notification: AccidentNotification) => void;
}

export function RealTimeNotifications({
  notifications,
  onDismiss,
  onViewDetails,
}: RealTimeNotificationsProps) {
  const [soundEnabled] = useState(true);

  useEffect(() => {
    if (notifications.length > 0 && soundEnabled) {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.frequency.value = 880;
      oscillator.type = 'sine';

      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.5);
    }
  }, [notifications.length, soundEnabled]);

  const getSeverityColor = (severidad: number) => {
    switch (severidad) {
      case 4:
        return 'bg-red-950 border-red-500 text-white';
      case 3:
        return 'bg-orange-950 border-orange-500 text-white';
      case 2:
        return 'bg-yellow-950 border-yellow-500 text-white';
      default:
        return 'bg-blue-950 border-blue-500 text-white';
    }
  };

  const getSeverityLabel = (severidad: number) => {
    switch (severidad) {
      case 4: return 'CRÍTICO';
      case 3: return 'ALTO';
      case 2: return 'MODERADO';
      default: return 'BAJO';
    }
  };

  const getAccidentTypeLabel = (tipo: string) => {
    const tipos: Record<string, string> = {
      impacto: 'IMPACTO FRONTAL',
      impacto_lateral: 'IMPACTO LATERAL',
      volcadura: 'VOLCADURA',
      desaceleracion_brusca: 'FRENADO BRUSCO',
    };
    return tipos[tipo] || tipo.toUpperCase();
  };

  const formatTimestamp = (date: Date) => {
    return date.toLocaleTimeString('es-BO', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  if (notifications.length === 0) return null;

  return (
    <div className="fixed top-20 right-6 flex flex-col gap-4 w-[400px] z-[9999]">
      {notifications.map((toast) => (
        <Alert
          key={toast.id}
          className={`relative flex flex-col ${getSeverityColor(toast.notification.evento.severidad)} border shadow-2xl animate-in slide-in-from-right-full duration-500 rounded-xl overflow-hidden p-0`}
        >
          {/* HEADER: Icono, Título y Botón Cerrar */}
          <div className="flex items-start justify-between p-4 bg-black/20 border-b border-white/10">
            <div className="flex gap-3">
              <div className="bg-white/10 p-2 rounded-lg h-fit">
                <AlertTriangle className="h-6 w-6 animate-pulse" />
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-semibold opacity-90 tracking-wider">ALERTA DE ACCIDENTE</span>
                <Badge variant="destructive" className="w-fit mt-1 text-xs font-bold px-2 py-0.5 border border-white/20 shadow-sm">
                  {getSeverityLabel(toast.notification.evento.severidad)}
                </Badge>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-white/70 hover:text-white hover:bg-white/20 -mt-1 -mr-1"
              onClick={() => onDismiss(toast.id)}
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          {/* BODY: Contenido Principal */}
          <div className="p-5 flex flex-col gap-4">
            {/* Tipo de Accidente (Grande) */}
            <div className="flex items-center gap-2">
                <div className="h-8 w-1 bg-white/50 rounded-full"></div>
                <h3 className="text-xl font-black tracking-tight uppercase leading-none">
                {getAccidentTypeLabel(toast.notification.evento.tipo_accidente)}
                </h3>
            </div>

            {/* Tarjeta de Detalles */}
            <AlertDescription className="m-0">
              <div className="grid gap-3 text-sm bg-black/20 rounded-lg p-4 border border-white/10 shadow-inner">
                
                {/* Fila 1: Vehículo y Velocidad */}
                <div className="flex items-center justify-between border-b border-white/10 pb-2">
                  <div className="flex items-center gap-2">
                    <Car className="h-4 w-4 opacity-70" />
                    <span className="font-bold text-base">{toast.notification.vehiculo_id}</span>
                  </div>
                  <div className="flex items-center gap-1 text-red-200">
                    <Activity className="h-4 w-4" />
                    <span className="font-mono font-bold text-lg">
                      {toast.notification.evento.velocidad_impacto.toFixed(0)} km/h
                    </span>
                  </div>
                </div>

                {/* Fila 2: Ubicación */}
                <div className="flex items-center justify-between text-white/90">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 opacity-70" />
                    <span className="text-xs font-mono">
                      {toast.notification.evento.ubicacion.latitud.toFixed(4)}, {toast.notification.evento.ubicacion.longitud.toFixed(4)}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-xs opacity-80">
                    <Clock className="h-3 w-3" />
                    {formatTimestamp(toast.timestamp)}
                  </div>
                </div>
              </div>

              {/* Servicios Requeridos */}
              <div className="mt-4">
                <div className="text-[10px] uppercase font-bold opacity-70 mb-2 tracking-widest">Servicios Requeridos</div>
                <div className="flex gap-2 flex-wrap">
                  {toast.notification.evento.servicios_requeridos.ambulancia && (
                    <Badge className="bg-red-600/90 hover:bg-red-600 text-white border-0">🚑 Ambulancia</Badge>
                  )}
                  {toast.notification.evento.servicios_requeridos.bomberos && (
                    <Badge className="bg-orange-600/90 hover:bg-orange-600 text-white border-0">🚒 Bomberos</Badge>
                  )}
                  {toast.notification.evento.servicios_requeridos.policia && (
                    <Badge className="bg-blue-600/90 hover:bg-blue-600 text-white border-0">🚓 Policía</Badge>
                  )}
                </div>
              </div>
            </AlertDescription>
          </div>

          {/* FOOTER: Botones */}
          <div className="flex gap-3 px-5 py-4 bg-black/30 border-t border-white/10">
            <Button
              variant="secondary"
              className="flex-1 font-bold shadow-lg bg-white hover:bg-gray-100 text-black"
              onClick={() => onViewDetails(toast.notification)}
            >
              Ver Detalles
            </Button>
            <Button
              variant="outline"
              className="flex-1 border-white/30 hover:bg-white/10 text-white"
              onClick={() => onDismiss(toast.id)}
            >
              Entendido
            </Button>
          </div>
        </Alert>
      ))}
    </div>
  );
}