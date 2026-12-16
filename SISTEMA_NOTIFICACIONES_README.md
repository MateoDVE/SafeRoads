# 🚨 Sistema de Notificaciones en Tiempo Real - SafeRoads

Sistema completo de notificaciones en tiempo real que conecta las simulaciones de accidentes IoT en Python con el dashboard web en React.

## ⚡ Inicio Rápido

### 1️⃣ Instalar Dependencias Python

```bash
cd MetodoSimulacionChoque
pip install -r requirements.txt
```

### 2️⃣ Iniciar Servidor WebSocket

**Windows:**
```bash
iniciar_servidor.bat
```

**Linux/Mac:**
```bash
chmod +x iniciar_servidor.sh
./iniciar_servidor.sh
```

**O manualmente:**
```bash
python servidor_notificaciones.py
```

Verás el mensaje:
```
🚀 Iniciando servidor de notificaciones en ws://localhost:8765
✓ Servidor activo y esperando conexiones...
```

### 3️⃣ Iniciar Frontend React

En otra terminal:
```bash
cd SafeRoads
pnpm dev
```

El frontend se abrirá en `http://localhost:5173` y se conectará automáticamente al servidor WebSocket.

### 4️⃣ Simular Accidentes

En otra terminal:

**Demo rápido (recomendado):**
```bash
cd MetodoSimulacionChoque
python test_notificaciones.py --demo
```

**Opciones disponibles:**
- `--demo` - Demo automático con 5 accidentes
- `--quick` - 3 accidentes rápidos (intervalo 2s)
- `--stress` - Prueba de estrés con 20 accidentes
- Sin argumentos - Menú interactivo

## 📋 Flujo Completo

```
┌─────────────────┐       ┌──────────────────┐       ┌──────────────┐
│  Simulación     │──────→│  WebSocket       │──────→│   Frontend   │
│  Python         │  WS   │  Server          │  WS   │   React      │
│  (accidentes)   │       │  (localhost:8765)│       │   (Dashboard)│
└─────────────────┘       └──────────────────┘       └──────────────┘
```

## 🎯 Características

### ✅ Backend (Python)
- Servidor WebSocket asíncrono
- Simulación realista de sensores IoT
- Detección automática de accidentes
- Transmisión en tiempo real
- Reconexión automática

### ✅ Frontend (React)
- Notificaciones visuales con animaciones
- Alertas sonoras
- Colores según severidad
- Auto-descarte de notificaciones
- Indicador de conexión en tiempo real
- Integración con dashboard existente

## 📦 Archivos Creados

### Python (MetodoSimulacionChoque/)
```
servidor_notificaciones.py    # Servidor WebSocket
sistema_notificaciones.py     # Sistema IoT + WebSocket
test_notificaciones.py        # Scripts de prueba
GUIA_NOTIFICACIONES.md        # Documentación detallada
iniciar_servidor.bat/.sh      # Scripts de inicio rápido
requirements.txt              # Actualizado con websockets
```

### React (SafeRoads/src/)
```
hooks/useWebSocket.ts                     # Hook personalizado WebSocket
components/RealTimeNotifications.tsx     # Componente de notificaciones
App.tsx                                   # Actualizado con integración
```

## 🎨 Tipos de Notificaciones

### Severidad
- 🔴 **CRÍTICO (4)** - Volcaduras, impactos de alta velocidad
- 🟠 **ALTO (3)** - Impactos moderados con servicios requeridos
- 🟡 **MODERADO (2)** - Desaceleraciones bruscas, impactos leves
- 🔵 **BAJO (1)** - Incidentes menores

### Tipos de Accidente
- 💥 **Impacto Frontal**
- 🚗 **Impacto Lateral**
- 🔄 **Volcadura**
- 🛑 **Desaceleración Brusca**

## 🧪 Ejemplo de Uso Programático

```python
from sistema_notificaciones import simular_y_notificar

# Simular un accidente que se enviará al frontend automáticamente
evento = simular_y_notificar(
    tipo_accidente="impacto_frontal",
    severidad=1.5,
    velocidad=80,
    id_vehiculo="VEH-001"
)
```

## 🔧 Configuración

### Puerto del Servidor WebSocket
Editar en ambos archivos si necesitas cambiar el puerto:

**Python:** `servidor_notificaciones.py`
```python
servidor_notificaciones = ServidorNotificaciones(host="localhost", port=8765)
```

**React:** `App.tsx`
```typescript
const { isConnected } = useWebSocket({
  url: 'ws://localhost:8765',
  // ...
});
```

## 📊 Visualización

Al recibir una notificación verás:

1. **Toast animado** en la esquina superior derecha con:
   - Tipo de accidente
   - ID del vehículo
   - Ubicación GPS
   - Velocidad de impacto
   - Servicios requeridos (ambulancia, bomberos, policía)
   - Botones de acción

2. **Actualización automática** del dashboard con:
   - Nuevo accidente en la lista
   - Actualización del mapa
   - Incremento del contador de alertas

3. **Indicador de conexión** en el header:
   - 🟢 Verde = Conectado
   - 🟡 Amarillo = Conectando

## 🐛 Troubleshooting

### El servidor no inicia
```bash
# Verificar que el puerto 8765 esté disponible
netstat -an | findstr :8765    # Windows
lsof -i :8765                  # Linux/Mac
```

### El frontend no se conecta
1. Verifica que el servidor Python esté corriendo
2. Revisa la consola del navegador (F12)
3. Busca mensajes de error del WebSocket

### No aparecen notificaciones
1. Verifica la conexión WebSocket (debe estar en verde)
2. Ejecuta las simulaciones: `python test_notificaciones.py --quick`
3. Revisa los logs del servidor Python

## 📚 Documentación Adicional

- `GUIA_NOTIFICACIONES.md` - Guía detallada del sistema
- `ModeloSensores.py` - Documentación del sistema IoT base
- `RESUMEN_PROYECTO.md` - Información general del proyecto

## 🚀 Próximos Pasos

1. **Persistencia:** Guardar notificaciones en base de datos
2. **Filtros:** Permitir filtrar por tipo y severidad
3. **Histórico:** Visualizar notificaciones pasadas
4. **Autenticación:** Sistema de login para operadores
5. **Múltiples servidores:** Escalabilidad horizontal
6. **WSS:** Conexión segura con SSL/TLS

## 📝 Notas

- Las notificaciones se auto-descartan después de 30 segundos
- El sistema intenta reconectar hasta 10 veces si se pierde la conexión
- Cada accidente simulado genera un nuevo ID único de vehículo
- Los datos de GPS se generan en el área de Cochabamba, Bolivia

---

**¡Listo para usar!** 🎉

Ejecuta el servidor, inicia el frontend, y simula algunos accidentes para ver el sistema en acción.
