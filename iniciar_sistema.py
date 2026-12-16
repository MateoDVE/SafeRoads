
"""
Script Principal para Iniciar Todo el Sistema SafeRoads
Inicia el servidor WebSocket, el frontend React y opcionalmente simulaciones
"""

import subprocess
import sys
import time
import os
from pathlib import Path

# Colores para la consola
class Colors:
    GREEN = '\033[92m'
    YELLOW = '\033[93m'
    RED = '\033[91m'
    BLUE = '\033[94m'
    RESET = '\033[0m'
    BOLD = '\033[1m'

def print_header():
    """Imprime el encabezado del sistema"""
    print(f"\n{Colors.BLUE}{'='*70}")
    print(f"{Colors.BOLD}    Sistema SafeRoads - Notificaciones en Tiempo Real")
    print(f"{'='*70}{Colors.RESET}\n")

def print_success(msg):
    print(f"{Colors.GREEN}✓ {msg}{Colors.RESET}")

def print_warning(msg):
    print(f"{Colors.YELLOW}⚠ {msg}{Colors.RESET}")

def print_error(msg):
    print(f"{Colors.RED}✗ {msg}{Colors.RESET}")

def print_info(msg):
    print(f"{Colors.BLUE}ℹ {msg}{Colors.RESET}")

def verificar_dependencias():
    """Verifica que las dependencias estén instaladas"""
    print_info("Verificando dependencias Python...")
    
    try:
        import websockets
        import numpy
        import matplotlib
        print_success("Dependencias Python OK")
        return True
    except ImportError as e:
        print_error(f"Falta dependencia: {e}")
        print_info("Instalando dependencias...")
        
        try:
            # Usar subprocess con output visible
            result = subprocess.run(
                [sys.executable, "-m", "pip", "install", "websockets", "numpy", "matplotlib"], 
                check=True
            )
            print_success("Dependencias instaladas correctamente")
            return True
        except subprocess.CalledProcessError as err:
            print_error(f"Error instalando dependencias: {err}")
            print_warning("Intenta instalar manualmente con:")
            print(f"  {sys.executable} -m pip install websockets numpy matplotlib")
            return False

def iniciar_servidor_websocket():
    """Inicia el servidor WebSocket en un proceso separado"""
    print_info("Iniciando servidor WebSocket...")
    
    # Buscar la ruta correcta
    servidor_path = Path(__file__).parent / "MetodoSimulacionChoque" / "servidor_notificaciones.py"
    
    # Si no existe, intentar desde el parent
    if not servidor_path.exists():
        servidor_path = Path(__file__).parent.parent / "SafeRoads" / "MetodoSimulacionChoque" / "servidor_notificaciones.py"
    
    if not servidor_path.exists():
        print_error(f"No se encuentra el archivo: {servidor_path}")
        return None
    
    try:
        # Iniciar en un proceso separado sin ventana nueva
        proceso = subprocess.Popen(
            [sys.executable, str(servidor_path)],
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            cwd=servidor_path.parent,
            creationflags=subprocess.CREATE_NO_WINDOW if sys.platform == 'win32' else 0
        )
        
        # Esperar un momento para verificar que inició
        time.sleep(2)
        
        if proceso.poll() is None:
            print_success("Servidor WebSocket iniciado (ws://localhost:8765)")
            return proceso
        else:
            # Capturar y mostrar el error
            stdout, stderr = proceso.communicate()
            print_error("El servidor WebSocket falló al iniciar")
            if stderr:
                error_msg = stderr.decode('utf-8', errors='ignore').strip()
                if error_msg:
                    print_error(f"Error: {error_msg}")
            return None
            
    except Exception as e:
        print_error(f"Error iniciando servidor: {e}")
        return None

def iniciar_frontend():
    """Inicia el frontend React"""
    print_info("Iniciando frontend React...")
    
    # La carpeta del frontend se llama "SafeRoads" dentro del directorio principal "SafeRoads"
    frontend_path = Path(__file__).parent / "SafeRoads"
    
    # Si no existe, buscar en el directorio actual
    if not frontend_path.exists():
        # Puede ser que ya estemos en SafeRoads, buscar la subcarpeta
        posibles_rutas = [
            Path(__file__).parent / "SafeRoads",
            Path(__file__).parent.parent / "SafeRoads" / "SafeRoads",
        ]
        for ruta in posibles_rutas:
            if ruta.exists() and (ruta / "package.json").exists():
                frontend_path = ruta
                break
    
    if not frontend_path.exists():
        print_error(f"No se encuentra el directorio: {frontend_path}")
        return None
    
    # Verificar si existe pnpm o npm
    gestor = "npm"
    try:
        subprocess.run(["pnpm", "--version"], capture_output=True, check=True, shell=True)
        gestor = "pnpm"
    except:
        pass
    
    try:
        # Iniciar en un proceso separado con shell=True para que encuentre npm
        proceso = subprocess.Popen(
            f'{gestor} run dev',
            cwd=frontend_path,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            shell=True,
            creationflags=subprocess.CREATE_NO_WINDOW if sys.platform == 'win32' else 0
        )
        
        # Esperar a que inicie
        print_info("Esperando a que el frontend inicie...")
        time.sleep(5)
        
        if proceso.poll() is None:
            print_success("Frontend React iniciado (http://localhost:5173)")
            return proceso
        else:
            print_error("El frontend falló al iniciar")
            return None
            
    except Exception as e:
        print_error(f"Error iniciando frontend: {e}")
        return None

def abrir_navegador():
    """Abre el navegador en la URL del frontend"""
    print_info("Abriendo navegador...")
    try:
        import webbrowser
        time.sleep(2)
        webbrowser.open('http://localhost:5173')
        print_success("Navegador abierto")
    except Exception as e:
        print_warning(f"No se pudo abrir el navegador automáticamente: {e}")
        print_info("Abre manualmente: http://localhost:5173")

def menu_simulaciones():
    """Muestra menú de opciones de simulación"""
    print(f"\n{Colors.BLUE}{'='*70}")
    print(f"{Colors.BOLD}Opciones de Simulación:{Colors.RESET}")
    print(f"{Colors.BLUE}{'='*70}{Colors.RESET}")
    print("1. Ejecutar prueba simple (1 accidente)")
    print("2. Ejecutar demo rápido (3 accidentes)")
    print("3. Ejecutar demo completo (5 accidentes)")
    print("4. No ejecutar simulaciones ahora")
    print(f"{Colors.BLUE}{'='*70}{Colors.RESET}")
    
    try:
        print(f"\n{Colors.YELLOW}Selecciona una opción (1-4): {Colors.RESET}", end='', flush=True)
        opcion = input().strip()
        return opcion
    except (KeyboardInterrupt, EOFError):
        print()
        return "4"

def ejecutar_simulacion(opcion):
    """Ejecuta la simulación seleccionada"""
    simulacion_path = Path(__file__).parent / "MetodoSimulacionChoque"
    
    if opcion == "1":
        print_info("Ejecutando prueba simple...")
        script = "prueba_simple.py"
    elif opcion == "2":
        print_info("Ejecutando demo rápido...")
        script = "test_notificaciones.py"
        args = ["--quick"]
    elif opcion == "3":
        print_info("Ejecutando demo completo...")
        script = "test_notificaciones.py"
        args = ["--demo"]
    else:
        return
    
    try:
        cmd = [sys.executable, str(simulacion_path / script)]
        if opcion != "1":
            cmd.extend(args)
        
        subprocess.run(cmd, cwd=simulacion_path)
    except Exception as e:
        print_error(f"Error ejecutando simulación: {e}")

def main():
    """Función principal"""
    print_header()
    
    # Verificar dependencias
    if not verificar_dependencias():
        print_error("No se pueden iniciar los servicios sin las dependencias")
        print_warning("\nIntenta ejecutar manualmente:")
        print(f"  {sys.executable} -m pip install websockets numpy matplotlib")
        try:
            input("\nPresiona Enter para salir...")
        except (KeyboardInterrupt, EOFError):
            pass
        return
    
    procesos = []
    
    try:
        # 1. Iniciar servidor WebSocket
        servidor = iniciar_servidor_websocket()
        if servidor:
            procesos.append(("Servidor WebSocket", servidor))
        else:
            print_error("No se pudo iniciar el servidor WebSocket")
            try:
                input("\nPresiona Enter para salir...")
            except (KeyboardInterrupt, EOFError):
                pass
            return
        
        # 2. Iniciar frontend
        frontend = iniciar_frontend()
        if frontend:
            procesos.append(("Frontend React", frontend))
        else:
            print_error("No se pudo iniciar el frontend")
            # Detener servidor
            servidor.terminate()
            try:
                input("\nPresiona Enter para salir...")
            except (KeyboardInterrupt, EOFError):
                pass
            return
        
        # 3. Abrir navegador
        abrir_navegador()
        
        # 4. Mostrar estado
        print(f"\n{Colors.GREEN}{'='*70}")
        print(f"{Colors.BOLD}✓ SISTEMA INICIADO CORRECTAMENTE{Colors.RESET}")
        print(f"{Colors.GREEN}{'='*70}{Colors.RESET}\n")
        print(f"  {Colors.BLUE}Servidor WebSocket:{Colors.RESET} ws://localhost:8765")
        print(f"  {Colors.BLUE}Frontend React:{Colors.RESET}     http://localhost:5173")
        print(f"\n{Colors.GREEN}{'='*70}{Colors.RESET}\n")
        
        # 5. Preguntar por simulaciones
        opcion_sim = menu_simulaciones()
        if opcion_sim in ["1", "2", "3"]:
            ejecutar_simulacion(opcion_sim)
        
        # 6. Mantener ejecutando
        print(f"\n{Colors.YELLOW}Sistema en ejecución...{Colors.RESET}")
        print(f"{Colors.YELLOW}Presiona Ctrl+C para detener todos los servicios{Colors.RESET}\n")
        
        # Mostrar información de servicios
        print(f"{Colors.BLUE}Servicios activos:{Colors.RESET}")
        for nombre, proceso in procesos:
            print(f"  • {nombre}: PID {proceso.pid}")
        
        print(f"\n{Colors.BLUE}Para simular más accidentes:{Colors.RESET}")
        print(f"  cd MetodoSimulacionChoque")
        print(f"  python prueba_simple.py")
        print(f"  python test_notificaciones.py --demo")
        
        # Esperar indefinidamente
        while True:
            time.sleep(1)
            # Verificar que los procesos sigan vivos
            for nombre, proceso in procesos:
                if proceso.poll() is not None:
                    print_error(f"{nombre} se detuvo inesperadamente")
                    raise KeyboardInterrupt
                    
    except KeyboardInterrupt:
        print(f"\n\n{Colors.YELLOW}Deteniendo servicios...{Colors.RESET}")
        
        # Detener todos los procesos
        for nombre, proceso in procesos:
            try:
                proceso.terminate()
                proceso.wait(timeout=5)
                print_success(f"{nombre} detenido")
            except:
                proceso.kill()
                print_warning(f"{nombre} forzado a detenerse")
        
        print(f"\n{Colors.GREEN}Sistema detenido correctamente{Colors.RESET}\n")

if __name__ == "__main__":
    try:
        main()
    except Exception as e:
        print_error(f"Error crítico: {e}")
        import traceback
        traceback.print_exc()
        try:
            input("\nPresiona Enter para salir...")
        except (KeyboardInterrupt, EOFError):
            pass
        sys.exit(1)
