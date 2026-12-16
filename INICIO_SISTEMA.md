# 🚀 Inicio Rápido - Sistema SafeRoads

## ⚡ Forma Más Fácil (1 Comando)

### Windows

Doble clic en:
```
INICIAR_TODO.bat
```

O desde PowerShell/CMD:
```bash
cd "C:\Users\Mateo\Documents\Mateo Tareas\Metodo\SafeRoads"
python iniciar_sistema.py
```

### Linux/Mac
```bash
cd SafeRoads
python3 iniciar_sistema.py
```

---

## 🎯 ¿Qué Hace el Script?

1. ✅ Verifica e instala dependencias Python
2. ✅ Inicia el servidor WebSocket (puerto 8765)
3. ✅ Inicia el frontend React (puerto 5173)
4. ✅ Abre el navegador automáticamente
5. ✅ Te pregunta si quieres ejecutar simulaciones

---

## 📋 Menú de Simulaciones

Cuando el sistema inicie, verás estas opciones:

```
1. Prueba simple (1 accidente)
2. Demo rápido (3 accidentes)
3. Demo completo (5 accidentes)
4. No ejecutar simulaciones
```

---

## 🛑 Detener el Sistema

Presiona **Ctrl+C** en la terminal donde ejecutaste `iniciar_sistema.py`

Esto detendrá automáticamente:
- Servidor WebSocket
- Frontend React

---

## ⚙️ Forma Manual (Si Prefieres)

### Terminal 1 - Servidor WebSocket
```bash
cd MetodoSimulacionChoque
python servidor_notificaciones.py
```

### Terminal 2 - Frontend
```bash
cd SafeRoads
npm run dev
```

### Terminal 3 - Simulaciones (Opcional)
```bash
cd MetodoSimulacionChoque
python prueba_simple.py
```

---

## 🐛 Solución de Problemas

### Error: "No se encuentra iniciar_sistema.py"
Asegúrate de estar en el directorio correcto:
```bash
cd "C:\Users\Mateo\Documents\Mateo Tareas\Metodo\SafeRoads"
```

### Error: "Import websockets could not be resolved"
```bash
pip install websockets numpy matplotlib
```

### Notificaciones en bucle
Presiona F5 en el navegador para recargar la página.

### Puerto ocupado
Si el puerto 8765 está ocupado:
```bash
# Windows
netstat -ano | findstr :8765
taskkill /PID <numero_pid> /F

# Linux/Mac
lsof -ti:8765 | xargs kill -9
```

---

## 📊 URLs del Sistema

- **Frontend:** http://localhost:5173
- **WebSocket:** ws://localhost:8765

---

## 🎮 Comandos Útiles

### Simular un accidente único
```bash
cd MetodoSimulacionChoque
python prueba_simple.py
```

### Demo automático
```bash
python test_notificaciones.py --demo
```

### Prueba rápida
```bash
python test_notificaciones.py --quick
```

### Menú interactivo
```bash
python test_notificaciones.py
```

---

## ✨ Características del Script Principal

- ✅ Instalación automática de dependencias
- ✅ Detección de npm/pnpm
- ✅ Apertura automática del navegador
- ✅ Menú interactivo de simulaciones
- ✅ Gestión de procesos integrada
- ✅ Detención limpia con Ctrl+C
- ✅ Verificación de servicios activos

---

**¡Listo para usar! 🎉**

Ejecuta `INICIAR_TODO.bat` o `python iniciar_sistema.py` y todo funcionará automáticamente.
