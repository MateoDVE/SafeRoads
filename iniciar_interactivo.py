#!/usr/bin/env python3
"""
Script interactivo simplificado para iniciar el sistema SafeRoads
Este script está optimizado para ejecución directa en terminal
"""

import sys
import subprocess
import time
from pathlib import Path

# Colores para terminal
class Colors:
    BLUE = '\033[94m'
    GREEN = '\033[92m'
    YELLOW = '\033[93m'
    RED = '\033[91m'
    RESET = '\033[0m'
    BOLD = '\033[1m'

def print_menu():
    """Muestra el menú principal"""
    print(f"\n{Colors.BLUE}{'='*70}")
    print(f"{Colors.BOLD}Sistema SafeRoads - Menú Interactivo{Colors.RESET}")
    print(f"{Colors.BLUE}{'='*70}{Colors.RESET}")
    print("1. Ejecutar prueba simple (1 accidente)")
    print("2. Ejecutar demo rápido (3 accidentes)")
    print("3. Ejecutar demo completo (5 accidentes)")
    print("4. Salir")
    print(f"{Colors.BLUE}{'='*70}{Colors.RESET}")

def ejecutar_simulacion(tipo):
    """Ejecuta una simulación"""
    scripts = {
        "1": "prueba_simple.py",
        "2": ("test_notificaciones.py", "demo_rapido"),
        "3": ("test_notificaciones.py", "demo_completo")
    }
    
    script_dir = Path(__file__).parent / "MetodoSimulacionChoque"
    
    print(f"\n{Colors.GREEN}Ejecutando simulación...{Colors.RESET}")
    print(f"{Colors.YELLOW}Las notificaciones aparecerán en http://localhost:5173{Colors.RESET}\n")
    
    try:
        if tipo == "1":
            script_path = script_dir / scripts[tipo]
            subprocess.run([sys.executable, str(script_path)], check=True)
        else:
            script_path = script_dir / scripts[tipo][0]
            funcion = scripts[tipo][1]
            # Ejecutar con importación directa
            cmd = f"from test_notificaciones import {funcion}; import asyncio; asyncio.run({funcion}())"
            subprocess.run(
                [sys.executable, "-c", cmd],
                check=True,
                cwd=str(script_dir)
            )
        
        print(f"\n{Colors.GREEN}✓ Simulación completada{Colors.RESET}")
        
    except subprocess.CalledProcessError as e:
        print(f"\n{Colors.RED}✗ Error ejecutando simulación: {e}{Colors.RESET}")
    except Exception as e:
        print(f"\n{Colors.RED}✗ Error: {e}{Colors.RESET}")

def main():
    """Función principal"""
    print(f"\n{Colors.BOLD}{Colors.BLUE}{'='*70}")
    print("    Sistema SafeRoads - Simulaciones de Accidentes")
    print(f"{'='*70}{Colors.RESET}")
    
    print(f"\n{Colors.YELLOW}Asegúrate de que los servicios estén corriendo:{Colors.RESET}")
    print("  • Servidor WebSocket: ws://localhost:8765")
    print("  • Frontend React: http://localhost:5173")
    
    while True:
        print_menu()
        
        try:
            opcion = input(f"\n{Colors.YELLOW}Selecciona una opción (1-4): {Colors.RESET}").strip()
            
            if opcion == "4":
                print(f"\n{Colors.GREEN}¡Hasta luego!{Colors.RESET}\n")
                break
            elif opcion in ["1", "2", "3"]:
                ejecutar_simulacion(opcion)
                
                # Preguntar si quiere continuar
                print(f"\n{Colors.YELLOW}¿Ejecutar otra simulación? (s/n): {Colors.RESET}", end='')
                respuesta = input().strip().lower()
                if respuesta not in ['s', 'si', 'y', 'yes']:
                    print(f"\n{Colors.GREEN}Sistema listo para más simulaciones cuando lo necesites.{Colors.RESET}\n")
                    break
            else:
                print(f"{Colors.RED}Opción no válida. Intenta de nuevo.{Colors.RESET}")
                
        except KeyboardInterrupt:
            print(f"\n\n{Colors.YELLOW}Operación cancelada.{Colors.RESET}\n")
            break
        except EOFError:
            print(f"\n{Colors.GREEN}Finalizando...{Colors.RESET}\n")
            break

if __name__ == "__main__":
    main()
