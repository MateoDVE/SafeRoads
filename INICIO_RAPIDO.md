# 🚀 GUÍA DE INICIO - Sistema de Notificaciones

## 📋 Instrucciones Paso a Paso

### Paso 1: Instalar Dependencias Python

Abre una terminal y ejecuta:

```bash
cd "c:\Users\Mateo\Documents\Mateo Tareas\Metodo\SafeRoads\MetodoSimulacionChoque"
pip install websockets numpy matplotlib
```

**Salida esperada:**
```
Successfully installed websockets-X.X
```

---

### Paso 2: Iniciar Servidor WebSocket

**En la misma terminal:**

```bash
python servidor_notificaciones.py
```

**Salida esperada:**
```
🚀 Iniciando servidor de notificaciones en ws://localhost:8765
✓ Servidor activo y esperando conexiones...
```

**✅ Deja esta terminal abierta** - El servidor debe estar corriendo todo el tiempo.

---

### Paso 3: Iniciar Frontend React

**Abre una NUEVA terminal:**

```bash
cd "c:\Users\Mateo\Documents\Mateo Tareas\Metodo\SafeRoads\SafeRoads"
pnpm dev
```

**Salida esperada:**
```
VITE v5.x.x  ready in XXX ms

➜  Local:   http://localhost:5173/
```

**Abre tu navegador en `http://localhost:5173`**

Deberías ver:
- ✅ El dashboard de SafeRoads
- ✅ En el header: **"Notificaciones Activas"** con un punto verde

**Si dice "Conectando..."**, espera unos segundos. Si no cambia a verde, revisa el Paso 2.

---

### Paso 4: Probar con Un Accidente Simple

**Abre una TERCERA terminal:**

```bash
cd "c:\Users\Mateo\Documents\Mateo Tareas\Metodo\SafeRoads\MetodoSimulacionChoque"
python prueba_simple.py
```

**Qué esperar:**
1. El script te pedirá que presiones Enter
2. Se conectará al servidor
3. Simulará un accidente
4. **EN EL NAVEGADOR** verás una notificación aparecer en la esquina superior derecha con:
   - 🚨 Alerta de accidente
   - Información del vehículo
   - Ubicación GPS
   - Botones de acción
5. **Escucharás un sonido de alerta**
6. El accidente aparecerá en el dashboard

---

### Paso 5: Probar con Múltiples Accidentes

Una vez que funcione el paso 4, prueba con más accidentes:

```bash
python test_notificaciones.py --demo
```

**Esto simulará:**
- 5 accidentes diferentes
- Con intervalos de 3 segundos
- Diferentes tipos: impactos, volcaduras, frenados
- Diferentes niveles de severidad

**En el navegador verás:**
- Notificaciones aparecer una tras otra
- Sonidos de alerta
- Actualizaciones en tiempo real del dashboard
- Contador de alertas aumentando

---

## ✅ Checklist de Verificación

Marca cada item cuando funcione:

- [ ] **Paso 1:** Dependencias Python instaladas sin errores
- [ ] **Paso 2:** Servidor WebSocket corriendo (mensaje "Servidor activo...")
- [ ] **Paso 3:** Frontend abierto en navegador con punto verde "Notificaciones Activas"
- [ ] **Paso 4:** Prueba simple muestra notificación en navegador con sonido
- [ ] **Paso 5:** Demo muestra múltiples notificaciones en secuencia

---

## 🐛 Solución de Problemas

### ❌ "Import websockets could not be resolved"

**Solución:**
```bash
pip install websockets
```

### ❌ "No se pudo conectar al servidor WebSocket"

**Posibles causas:**
1. El servidor no está corriendo → Ejecuta `python servidor_notificaciones.py`
2. Puerto 8765 está ocupado → Verifica con: `netstat -an | findstr :8765`
3. Firewall bloqueando → Permite Python en el firewall

### ❌ Frontend dice "Conectando..." pero nunca cambia a verde

**Solución:**
1. Cierra el navegador
2. Detén el servidor (Ctrl+C)
3. Reinicia el servidor: `python servidor_notificaciones.py`
4. Recarga el navegador

### ❌ No aparecen notificaciones en el navegador

**Verifica:**
1. ✅ Punto verde en el header
2. ✅ Consola del navegador (F12) sin errores
3. ✅ Terminal del servidor muestra "Cliente conectado"

**Prueba manualmente:**
```bash
python prueba_simple.py
```

---

## 📊 Estado del Sistema

### Terminal 1: Servidor WebSocket
```
✓ Servidor activo y esperando conexiones...
✓ Nuevo cliente conectado. Total clientes: 1
📡 Evento transmitido a 1 clientes
```

### Terminal 2: Frontend React
```
➜  Local:   http://localhost:5173/
```

### Terminal 3: Simulaciones
```
✓ Conectado al servidor de notificaciones
💥 Simulando impacto frontal...
✓ ACCIDENTE SIMULADO Y TRANSMITIDO
```

### Navegador (Consola F12)
```
🔌 Intentando conectar a ws://localhost:8765...
✓ WebSocket conectado
📨 Mensaje recibido: conexion_exitosa
🚨 ALERTA DE ACCIDENTE RECIBIDA: {...}
```

---

## 🎯 Próximos Pasos

Una vez que todo funcione:

1. **Experimenta con diferentes tipos:**
   ```bash
   python test_notificaciones.py
   # Menú interactivo con opciones
   ```

2. **Prueba de estrés:**
   ```bash
   python test_notificaciones.py --stress
   # 20 accidentes con intervalo de 2s
   ```

3. **Integra en tu código:**
   ```python
   from sistema_notificaciones import simular_y_notificar
   
   evento = simular_y_notificar(
       tipo_accidente="volcadura",
       severidad=2.0,
       velocidad=90,
       id_vehiculo="VEH-CUSTOM-001"
   )
   ```

---

## 📚 Documentación Completa

- **SISTEMA_NOTIFICACIONES_README.md** - Visión general completa
- **GUIA_NOTIFICACIONES.md** - Documentación técnica detallada
- **ModeloSensores.py** - Código fuente comentado

---

## 💡 Comandos Rápidos de Referencia

```bash
# Iniciar servidor
cd MetodoSimulacionChoque
python servidor_notificaciones.py

# Iniciar frontend (nueva terminal)
cd SafeRoads
pnpm dev

# Prueba simple (nueva terminal)
cd MetodoSimulacionChoque
python prueba_simple.py

# Demo completo
python test_notificaciones.py --demo

# Prueba rápida (3 accidentes)
python test_notificaciones.py --quick

# Menú interactivo
python test_notificaciones.py
```

---

**¡Listo! 🎉**

Si completaste todos los pasos del checklist, tu sistema de notificaciones está funcionando correctamente.
