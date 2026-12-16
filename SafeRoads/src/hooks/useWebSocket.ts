import { useEffect, useRef, useState, useCallback } from 'react';

export interface AccidentNotification {
  tipo: string;
  vehiculo_id: string;
  evento: {
    timestamp: string;
    tipo_accidente: string;
    severidad: number;
    ubicacion: {
      latitud: number;
      longitud: number;
    };
    velocidad_impacto: number;
    magnitud_aceleracion: number;
    servicios_requeridos: {
      ambulancia: boolean;
      bomberos: boolean;
      policia: boolean;
    };
    datos_completos: any;
  };
}

export interface WebSocketMessage {
  tipo: 'conexion_exitosa' | 'alerta_accidente' | 'pong';
  mensaje?: string;
  timestamp?: string;
  timestamp_servidor?: string;
  datos?: AccidentNotification;
  clientes_totales?: number;
}

interface UseWebSocketOptions {
  url: string;
  onAccidentNotification?: (notification: AccidentNotification) => void;
  onConnect?: () => void;
  onDisconnect?: () => void;
  onError?: (error: Event) => void;
  reconnectInterval?: number;
  reconnectAttempts?: number;
}

export function useWebSocket({
  url,
  onAccidentNotification,
  onConnect,
  onDisconnect,
  onError,
  reconnectInterval = 3000,
  reconnectAttempts = 5,
}: UseWebSocketOptions) {
  const [isConnected, setIsConnected] = useState(false);
  const [lastMessage, setLastMessage] = useState<WebSocketMessage | null>(null);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [reconnectCount, setReconnectCount] = useState(0);
  
  const ws = useRef<WebSocket | null>(null);
  const reconnectTimer = useRef<number | null>(null);
  const pingInterval = useRef<number | null>(null);

  const connect = useCallback(() => {
    // Prevenir múltiples conexiones
    if (ws.current?.readyState === WebSocket.OPEN || ws.current?.readyState === WebSocket.CONNECTING) {
      console.log('⚠️ Ya existe una conexión activa');
      return;
    }

    try {
      console.log(`🔌 Intentando conectar a ${url}...`);
      ws.current = new WebSocket(url);

      ws.current.onopen = () => {
        console.log('✓ WebSocket conectado');
        setIsConnected(true);
        setConnectionError(null);
        setReconnectCount(0);
        onConnect?.();

        // Iniciar ping cada 30 segundos para mantener la conexión activa
        pingInterval.current = setInterval(() => {
          if (ws.current?.readyState === WebSocket.OPEN) {
            ws.current.send(JSON.stringify({ tipo: 'ping' }));
          }
        }, 30000);
      };

      ws.current.onmessage = (event) => {
        try {
          const message: WebSocketMessage = JSON.parse(event.data);
          setLastMessage(message);

          console.log('📨 Mensaje recibido:', message.tipo);

          // Procesar notificaciones de accidentes
          if (message.tipo === 'alerta_accidente') {
            console.log('🚨 ALERTA RECIBIDA - Estructura completa:', message);
            
            // El mensaje puede venir con 'datos' o directamente con 'vehiculo_id' y 'evento'
            const notificationData = message.datos || message;
            
            if (notificationData && (notificationData as any).vehiculo_id) {
              console.log('✅ Procesando notificación:', notificationData);
              onAccidentNotification?.(notificationData as AccidentNotification);
            } else {
              console.warn('⚠️ Estructura de mensaje no reconocida:', message);
            }

            // Enviar confirmación de recepción
            if (ws.current?.readyState === WebSocket.OPEN) {
              const eventoId = (notificationData as any).evento?.timestamp || Date.now().toString();
              ws.current.send(
                JSON.stringify({
                  tipo: 'confirmacion_recepcion',
                  evento_id: eventoId,
                })
              );
            }
          }
        } catch (error) {
          console.error('Error procesando mensaje:', error);
        }
      };

      ws.current.onerror = (error) => {
        console.error('❌ Error en WebSocket:', error);
        setConnectionError('Error de conexión');
        onError?.(error);
      };

      ws.current.onclose = (event) => {
        console.log('✗ WebSocket desconectado', event.code, event.reason);
        setIsConnected(false);
        onDisconnect?.();

        // Limpiar ping interval
        if (pingInterval.current) {
          clearInterval(pingInterval.current);
          pingInterval.current = null;
        }

        // Solo reconectar si fue cierre no intencional (no 1000 = cierre normal)
        if (event.code !== 1000 && reconnectCount < reconnectAttempts) {
          console.log(
            `🔄 Reconectando en ${reconnectInterval / 1000}s... (Intento ${reconnectCount + 1}/${reconnectAttempts})`
          );
          reconnectTimer.current = window.setTimeout(() => {
            setReconnectCount((prev) => prev + 1);
            connect();
          }, reconnectInterval);
        } else if (event.code === 1000) {
          console.log('✓ Conexión cerrada normalmente');
        } else {
          setConnectionError('No se pudo conectar al servidor de notificaciones');
          console.error('❌ Máximo de intentos de reconexión alcanzado');
        }
      };
    } catch (error) {
      console.error('Error creando WebSocket:', error);
      setConnectionError('Error al crear conexión');
    }
  }, [url, onConnect, onDisconnect, onError, onAccidentNotification, reconnectInterval, reconnectAttempts, reconnectCount]);

  const disconnect = useCallback(() => {
    if (reconnectTimer.current) {
      clearTimeout(reconnectTimer.current);
      reconnectTimer.current = null;
    }
    if (pingInterval.current) {
      clearInterval(pingInterval.current);
      pingInterval.current = null;
    }
    if (ws.current) {
      ws.current.close();
      ws.current = null;
    }
    setIsConnected(false);
  }, []);

  const sendMessage = useCallback((message: any) => {
    if (ws.current?.readyState === WebSocket.OPEN) {
      ws.current.send(JSON.stringify(message));
      return true;
    }
    console.warn('⚠️ WebSocket no está conectado');
    return false;
  }, []);

  useEffect(() => {
    // Evitar múltiples conexiones
    if (ws.current?.readyState === WebSocket.OPEN || ws.current?.readyState === WebSocket.CONNECTING) {
      return;
    }
    
    connect();

    return () => {
      disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    isConnected,
    lastMessage,
    connectionError,
    reconnectCount,
    sendMessage,
    connect,
    disconnect,
  };
}
