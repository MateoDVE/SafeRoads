import {
  X,
  AlertTriangle,
  Car,
  MapPin,
  Phone,
  User,
  CheckCircle2,
  Ambulance,
  Shield,
  Send,
  MessageSquare,
} from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Textarea } from './ui/textarea';
import { Separator } from './ui/separator';
import type { Accident } from '../types';
import { useState } from 'react';
import { toast } from 'sonner';

interface AccidentDetailsModalProps {
  accident: Accident | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdateContacts?: (accidentId: string, contactId: string) => void;
}

export function AccidentDetailsModal({
  accident,
  isOpen,
  onClose,
  onUpdateStatus,
}: AccidentDetailsModalProps) {
  const [notes, setNotes] = useState(accident?.notas || '');

  if (!accident) return null;

  const handleNotifyFamily = (contactId: string, contactName: string) => {
    // Simular retraso de red
    const promise = new Promise((resolve) => setTimeout(resolve, 1500));

    toast.promise(promise, {
      loading: `Enviando alerta SMS a ${contactName}...`,
      success: () => {
        if (onUpdateContacts && accident) {
          onUpdateContacts(accident.id, contactId);
        }
        return `Notificación enviada a ${contactName}`;
      },
      error: 'Error al enviar notificación',
    });
  };

  const getCriticalityColor = (criticidad: Accident['criticidad']) => {
    switch (criticidad) {
      case 'CRITICA':
        return 'bg-red-600 text-white';
      case 'ALTA':
        return 'bg-amber-600 text-white';
      case 'MEDIA':
        return 'bg-yellow-600 text-white';
    }
  };

  const handleAssignTeam = () => {
    toast.success('Equipo de respuesta asignado', {
      description: 'Ambulancia-06 ha sido notificada y está en camino',
    });
    onUpdateStatus(accident.id, 'EN_CAMINO');
  };

  const handleNotifyPolice = () => {
    toast.success('Policía notificada', {
      description: 'La unidad policial más cercana ha sido alertada',
    });
  };

  const handleMarkAttended = () => {
    toast.success('Accidente marcado como atendido', {
      description: 'El incidente ha sido resuelto exitosamente',
    });
    onUpdateStatus(accident.id, 'ATENDIDO');
  };

  const handleUpdateContacts = (accidentId: string, contactId: string) => {
    const now = new Date();
    const timeString = `${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;

    setAccidents(
      accidents.map((acc) => {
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

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-slate-900 border-slate-700 text-white">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between text-xl">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-600 rounded-lg">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <p>Detalles del Accidente</p>
                <p className="text-sm text-slate-400 mt-1">ID: {accident.id}</p>
              </div>
            </div>
            <Badge className={getCriticalityColor(accident.criticidad)}>
              {accident.criticidad}
            </Badge>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Critical Information */}
          <div className="bg-red-950/30 border border-red-800 rounded-lg p-4">
            <h3 className="text-red-400 mb-3 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" />
              Información Crítica del Evento
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-slate-400 text-sm">Tipo de Condición</p>
                <p className="text-white mt-1">{accident.tipo.replace(/_/g, ' ')}</p>
              </div>
              <div>
                <p className="text-slate-400 text-sm">Fecha y Hora</p>
                <p className="text-white mt-1">
                  {accident.fecha} - {accident.hora}
                </p>
              </div>
              <div>
                <p className="text-slate-400 text-sm">Tiempo Transcurrido</p>
                <p className="text-amber-400 mt-1">Hace {accident.tiempoTranscurrido}</p>
              </div>
              <div>
                <p className="text-slate-400 text-sm">Estado Actual</p>
                <p className="text-white mt-1">{accident.estado.replace(/_/g, ' ')}</p>
              </div>
            </div>
          </div>

          {/* Vehicle and Driver Information */}
          <div className="bg-slate-800 rounded-lg p-4">
            <h3 className="text-white mb-3 flex items-center gap-2">
              <Car className="w-4 h-4 text-blue-400" />
              Datos del Vehículo y Conductor
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-slate-400 text-sm">Placa del Vehículo</p>
                <p className="text-white mt-1">{accident.placa}</p>
              </div>
              <div>
                <p className="text-slate-400 text-sm">ID del Vehículo</p>
                <p className="text-white mt-1">{accident.vehiculoId}</p>
              </div>
              <div>
                <p className="text-slate-400 text-sm">Conductor</p>
                <p className="text-white mt-1">{accident.conductor}</p>
              </div>
              {accident.equipoAsignado && (
                <div>
                  <p className="text-slate-400 text-sm">Equipo Asignado</p>
                  <p className="text-green-400 mt-1">{accident.equipoAsignado}</p>
                </div>
              )}
            </div>
          </div>

          {/* Location */}
          <div className="bg-slate-800 rounded-lg p-4">
            <h3 className="text-white mb-3 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-red-400" />
              Ubicación del Incidente
            </h3>
            <p className="text-white mb-2">{accident.direccion}</p>
            <div className="flex gap-4 text-sm text-slate-400">
              <span>Latitud: {accident.coordenadas.lat}</span>
              <span>Longitud: {accident.coordenadas.lng}</span>
            </div>
          </div>

          {/* Emergency Contacts */}
          <div className="bg-slate-800 rounded-lg p-4">
            <h3 className="text-white mb-3 flex items-center gap-2">
              <Phone className="w-4 h-4 text-green-400" />
              Contactos de Emergencia
            </h3>
            <div className="space-y-3">
              {accident.contactosNotificados.map((contact) => (
                <div
                  key={contact.id}
                  className="flex items-center justify-between p-3 bg-slate-900 rounded border border-slate-700"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`p-2 rounded-full ${contact.notificado ? 'bg-green-900/30' : 'bg-slate-800'}`}
                    >
                      <User
                        className={`w-4 h-4 ${contact.notificado ? 'text-green-500' : 'text-slate-400'}`}
                      />
                    </div>
                    <div>
                      <p className="text-white">{contact.nombre}</p>
                      <div className="flex items-center gap-2 text-xs">
                        <span className="text-slate-400">{contact.relacion}</span>
                        <span className="text-slate-600">•</span>
                        <span className="text-slate-400">{contact.telefono}</span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    {contact.notificado ? (
                      <div className="flex items-center gap-2 px-3 py-1.5 bg-green-950/30 rounded-md border border-green-900">
                        <CheckCircle2 className="w-3 h-3 text-green-500" />
                        <span className="text-green-400 text-xs font-medium">Notificado</span>
                        {contact.horaNotificacion && (
                          <span className="text-green-600 text-xs ml-1">
                            {contact.horaNotificacion}
                          </span>
                        )}
                      </div>
                    ) : (
                      <Button
                        size="sm"
                        onClick={() => handleNotifyFamily(contact.id, contact.nombre)}
                        className="bg-blue-600/20 hover:bg-blue-600/40 text-blue-400 border border-blue-600/50 h-8"
                      >
                        <Send className="w-3 h-3 mr-2" />
                        Enviar Alerta
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Mensaje de simulación */}
            <div className="mt-3 p-2 bg-blue-950/20 rounded border border-blue-900/30 flex gap-2">
              <MessageSquare className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
              <p className="text-xs text-blue-300/70">
                Al enviar alerta, el sistema despacha automáticamente un SMS con la ubicación GPS y
                estado del conductor.
              </p>
            </div>
          </div>
          {/* Action Buttons */}
          <div className="bg-slate-800 rounded-lg p-4">
            <h3 className="text-white mb-3 flex items-center gap-2">
              <Ambulance className="w-4 h-4 text-blue-400" />
              Acciones de Respuesta
            </h3>
            <div className="grid grid-cols-3 gap-3">
              <Button
                onClick={handleAssignTeam}
                disabled={accident.estado !== 'PENDIENTE_RESPUESTA'}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                <Ambulance className="w-4 h-4 mr-2" />
                Asignar Equipo
              </Button>
              <Button
                onClick={handleNotifyPolice}
                className="bg-indigo-600 hover:bg-indigo-700 text-white"
              >
                <Shield className="w-4 h-4 mr-2" />
                Notificar Policía
              </Button>
              <Button
                onClick={handleMarkAttended}
                disabled={accident.estado === 'ATENDIDO'}
                className="bg-green-600 hover:bg-green-700 text-white"
              >
                <CheckCircle2 className="w-4 h-4 mr-2" />
                Marcar Atendido
              </Button>
            </div>
          </div>

          {/* Notes */}
          <div className="bg-slate-800 rounded-lg p-4">
            <h3 className="text-white mb-3">Notas de Respuesta</h3>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Agregar notas sobre el incidente, estado del paciente, acciones tomadas..."
              className="min-h-[100px] bg-slate-900 border-slate-700 text-white placeholder:text-slate-500"
            />
            <div className="flex justify-end mt-3">
              <Button
                onClick={() => toast.success('Notas guardadas exitosamente')}
                variant="outline"
                className="border-slate-600 text-white hover:bg-slate-700"
              >
                Guardar Notas
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
