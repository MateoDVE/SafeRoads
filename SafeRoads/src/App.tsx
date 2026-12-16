import { useState, useCallback } from 'react';
import { LayoutDashboard, Car, FileText, Settings, AlertTriangle, Bell } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { Badge } from './components/ui/badge';
import { Dashboard } from './components/Dashboard';
import { VehicleManagement } from './components/VehicleManagement';
import { HistoricalLog } from './components/HistoricalLog';
import { Toaster } from './components/ui/sonner';
import { RealTimeNotifications } from './components/RealTimeNotifications';
import { useWebSocket, type AccidentNotification } from './hooks/useWebSocket';
import { toast } from 'sonner';
// Usamos SOLO los datos de mockData (que ahora incluyen la simulación)
import { mockAccidents, mockVehicles, mockSensors, mockHistoricalRecords } from './data/mockData';
import type { Accident, Vehicle } from './types';

interface NotificationToast {
  id: string;
  notification: AccidentNotification;
  timestamp: Date;
}

export default function App() {
  // Inicialización simple y directa
  const [accidents, setAccidents] = useState<Accident[]>(mockAccidents);
  const [vehicles, setVehicles] = useState<Vehicle[]>(mockVehicles);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [notifications, setNotifications] = useState<NotificationToast[]>([]);
  const [wsConnected, setWsConnected] = useState(false);

  // Función para convertir la notificación de Python al formato del frontend
  const convertNotificationToAccident = useCallback((notification: AccidentNotification): Accident => {
    const vehiculo = vehicles.find((v) => v.id === notification.vehiculo_id);
    const now = new Date();
    const timeString = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

    const tipoMap: Record<string, Accident['tipo']> = {
      impacto: 'IMPACTO',
      impacto_lateral: 'IMPACTO',
      volcadura: 'VOLCADURA',
      desaceleracion_brusca: 'DESACELERACION_BRUSCA',
    };

    const criticidadMap: Record<number, Accident['criticidad']> = {
      4: 'CRITICA',
      3: 'ALTA',
      2: 'MEDIA',
      1: 'MEDIA',
    };

    return {
      id: `ACC-${String(accidents.length + 1).padStart(3, '0')}`,
      vehiculoId: notification.vehiculo_id,
      placa: vehiculo?.placa || 'Desconocida',
      conductor: vehiculo?.conductor || 'Desconocido',
      tipo: tipoMap[notification.evento.tipo_accidente] || 'IMPACTO',
      fecha: now.toLocaleDateString('es-BO'),
      hora: timeString,
      coordenadas: {
        lat: notification.evento.ubicacion.latitud,
        lng: notification.evento.ubicacion.longitud,
      },
      direccion: `Lat: ${notification.evento.ubicacion.latitud.toFixed(6)}, Lng: ${notification.evento.ubicacion.longitud.toFixed(6)}`,
      estado: 'PENDIENTE_RESPUESTA',
      criticidad: criticidadMap[notification.evento.severidad] || 'MEDIA',
      contactosNotificados: [],
      tiempoTranscurrido: '0 min',
      notas: `Velocidad de impacto: ${notification.evento.velocidad_impacto.toFixed(1)} km/h. Magnitud: ${notification.evento.magnitud_aceleracion.toFixed(1)} m/s²`,
    };
  }, [vehicles, accidents.length]);

  // Manejar notificaciones de accidentes en tiempo real
  const handleAccidentNotification = useCallback((notification: AccidentNotification) => {
    console.log('🚨 Nueva notificación de accidente en handleAccidentNotification:', notification);
    console.log('📋 Estructura de notification.evento:', notification.evento);
    console.log('🔢 Severidad:', notification.evento?.severidad);
    console.log('📍 Ubicación:', notification.evento?.ubicacion);

    // Verificar si ya existe esta notificación (evitar duplicados)
    const notificationKey = `${notification.vehiculo_id}-${notification.evento.timestamp}`;
    const exists = notifications.some(
      (n) => `${n.notification.vehiculo_id}-${n.notification.evento.timestamp}` === notificationKey
    );

    if (exists) {
      console.log('⚠️ Notificación duplicada, ignorando');
      console.log('⚠️ Notificación duplicada ignorada');
      return;
    }

    // Agregar a la lista de notificaciones toast
    const newToast: NotificationToast = {
      id: `notif-${Date.now()}-${Math.random()}`,
      notification,
      timestamp: new Date(),
    };
    setNotifications((prev) => [newToast, ...prev.slice(0, 4)]); // Máximo 5 notificaciones

    // Convertir y agregar al listado de accidentes
    const newAccident = convertNotificationToAccident(notification);
    setAccidents((prev) => [newAccident, ...prev]);

    // Auto-remover notificación después de 15 segundos
    setTimeout(() => {
      setNotifications((prev) => prev.filter((n) => n.id !== newToast.id));
    }, 15000);
  }, [convertNotificationToAccident, notifications]);

  // Conectar al WebSocket
  useWebSocket({
    url: 'ws://localhost:8765',
    onAccidentNotification: handleAccidentNotification,
    onConnect: () => {
      console.log('✓ Conectado al servidor de notificaciones');
      setWsConnected(true);
      // Solo mostrar toast la primera vez que se conecta
      if (!wsConnected) {
        toast.success('Sistema de notificaciones conectado', {
          description: 'Esperando alertas de accidentes en tiempo real',
          duration: 3000,
        });
      }
    },
    onDisconnect: () => {
      console.log('✗ Desconectado del servidor de notificaciones');
      setWsConnected(false);
    },
    onError: (error) => {
      console.error('❌ Error en WebSocket:', error);
    },
    reconnectInterval: 5000,
    reconnectAttempts: 3,
  });

  const handleUpdateAccidentStatus = (id: string, status: Accident['estado']) => {
    setAccidents(accidents.map((acc) => (acc.id === id ? { ...acc, estado: status } : acc)));
  };

  const handleUpdateContacts = (accidentId: string, contactId: string) => {
    const now = new Date();
    const timeString = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

    setAccidents((prev) =>
      prev.map((acc) => {
        if (acc.id !== accidentId) return acc;

        return {
          ...acc,
          contactosNotificados: acc.contactosNotificados.map((contact) =>
            contact.id === contactId
              ? { ...contact, notificado: true, horaNotificacion: timeString }
              : contact
          ),
        };
      })
    );
  };

  const handleAddVehicle = (vehicle: Omit<Vehicle, 'id'>) => {
    const newVehicle: Vehicle = {
      ...vehicle,
      id: `VEH-${String(vehicles.length + 1).padStart(3, '0')}`,
    };
    setVehicles([...vehicles, newVehicle]);
  };

  const handleUpdateVehicle = (id: string, updates: Partial<Vehicle>) => {
    setVehicles(vehicles.map((v) => (v.id === id ? { ...v, ...updates } : v)));
  };

  const handleDeleteVehicle = (id: string) => {
    setVehicles(vehicles.filter((v) => v.id !== id));
  };

  const handleDismissNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const handleViewDetails = useCallback((notification: AccidentNotification) => {
    // Cambiar a la pestaña de dashboard
    setActiveTab('dashboard');
    // Descartar la notificación
    const toastId = notifications.find((n) => n.notification === notification)?.id;
    if (toastId) {
      handleDismissNotification(toastId);
    }
    toast.info('Mostrando detalles del accidente en el dashboard');
  }, [notifications, handleDismissNotification]);

  const pendingAccidentsCount = accidents.filter((a) => a.estado === 'PENDIENTE_RESPUESTA').length;

  return (
    <div className="min-h-screen bg-slate-950">
      {/* Notificaciones en tiempo real */}
      <RealTimeNotifications
        notifications={notifications}
        onDismiss={handleDismissNotification}
        onViewDetails={handleViewDetails}
      />

      <header className="bg-slate-900 border-b border-slate-800 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-red-600 rounded-lg">
              <AlertTriangle className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-white text-xl">
                Sistema de Detección de Accidentes - Cochabamba
              </h1>
              <p className="text-slate-400 text-sm">Centro de Control de Emergencias</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-4 py-2 bg-slate-800 rounded-lg border border-slate-700">
              <div className={`w-2 h-2 ${wsConnected ? 'bg-green-500' : 'bg-yellow-500'} rounded-full animate-pulse`} />
              <span className="text-slate-300 text-sm">
                {wsConnected ? 'Notificaciones Activas' : 'Conectando...'}
              </span>
            </div>
            {pendingAccidentsCount > 0 && (
              <div className="flex items-center gap-2 px-4 py-2 bg-red-950 rounded-lg border border-red-800 animate-pulse">
                <Bell className="w-4 h-4 text-red-400" />
                <span className="text-red-400 text-sm">
                  {pendingAccidentsCount}{' '}
                  {pendingAccidentsCount === 1 ? 'alerta pendiente' : 'alertas pendientes'}
                </span>
              </div>
            )}
            <div className="text-right">
              <p className="text-white text-sm">Operador: Juan Pérez</p>
              <p className="text-slate-400 text-xs">Turno: 14:00 - 22:00</p>
            </div>
          </div>
        </div>
      </header>

      <main className="p-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="h-[calc(100vh-140px)]">
          <TabsList className="bg-slate-900 border border-slate-800 mb-4">
            <TabsTrigger
              value="dashboard"
              className="data-[state=active]:bg-slate-800 data-[state=active]:text-white text-slate-400"
            >
              <LayoutDashboard className="w-4 h-4 mr-2" />
              Dashboard Principal
              {pendingAccidentsCount > 0 && (
                <Badge className="ml-2 bg-red-600 text-white">{pendingAccidentsCount}</Badge>
              )}
            </TabsTrigger>
            <TabsTrigger
              value="vehicles"
              className="data-[state=active]:bg-slate-800 data-[state=active]:text-white text-slate-400"
            >
              <Car className="w-4 h-4 mr-2" />
              Gestión de Vehículos
            </TabsTrigger>
            <TabsTrigger
              value="history"
              className="data-[state=active]:bg-slate-800 data-[state=active]:text-white text-slate-400"
            >
              <FileText className="w-4 h-4 mr-2" />
              Registro Histórico
            </TabsTrigger>
            <TabsTrigger
              value="settings"
              className="data-[state=active]:bg-slate-800 data-[state=active]:text-white text-slate-400"
            >
              <Settings className="w-4 h-4 mr-2" />
              Configuración
            </TabsTrigger>
          </TabsList>

          <div className="h-[calc(100%-52px)]">
            <TabsContent value="dashboard" className="h-full m-0">
              <Dashboard
                accidents={accidents}
                sensors={mockSensors}
                onUpdateAccidentStatus={handleUpdateAccidentStatus}
                onUpdateContacts={handleUpdateContacts}
              />
            </TabsContent>

            <TabsContent value="vehicles" className="h-full m-0">
              <VehicleManagement
                vehicles={vehicles}
                onAddVehicle={handleAddVehicle}
                onUpdateVehicle={handleUpdateVehicle}
                onDeleteVehicle={handleDeleteVehicle}
              />
            </TabsContent>

            <TabsContent value="history" className="h-full m-0">
              <HistoricalLog records={mockHistoricalRecords} />
            </TabsContent>

            <TabsContent value="settings" className="h-full m-0">
              <div className="h-full bg-slate-900 rounded-lg border border-slate-700 p-6">
                <h2 className="text-white text-xl mb-4 flex items-center gap-2">
                  <Settings className="w-6 h-6 text-blue-400" />
                  Configuración del Sistema
                </h2>
                <div className="mt-6 space-y-4">
                  <div className="p-4 bg-slate-800 rounded-lg border border-slate-700">
                    <h3 className="text-white mb-2">Gestión de Usuarios</h3>
                    <p className="text-slate-400 text-sm">
                      Administrar cuentas de operadores y personal de emergencia
                    </p>
                  </div>
                </div>
              </div>
            </TabsContent>
          </div>
        </Tabs>
      </main>

      <Toaster position="top-right" theme="dark" richColors />
    </div>
  );
}
