#!/usr/bin/env python3
"""
Script para limpiar y reiniciar el sistema SafeRoads
"""

import subprocess
import sys
import time

def limpiar_procesos():
    """Detiene todos los procesos relacionados"""
    print("🧹 Limpiando procesos existentes...")
    
    # Matar procesos Python (servidor WebSocket)
    try:
        subprocess.run(["taskkill", "/F", "/IM", "python.exe"], 
                      capture_output=True, check=False)
        print("  ✓ Procesos Python detenidos")
    except:
        pass
    
    # Matar procesos Node (frontend)
    try:
        subprocess.run(["taskkill", "/F", "/IM", "node.exe"], 
                      capture_output=True, check=False)
        print("  ✓ Procesos Node detenidos")
    except:
        pass
    
    time.sleep(2)
    print("✓ Limpieza completada\n")

def verificar_puerto(puerto):
    """Verifica si un puerto está libre"""
    result = subprocess.run(
        ["netstat", "-ano"], 
        capture_output=True, 
        text=True
    )
    return str(puerto) not in result.stdout

def main():
    print("="*70)
    print("REINICIO LIMPIO DEL SISTEMA SAFEROADS")
    print("="*70 + "\n")
    
    # Limpiar procesos existentes
    limpiar_procesos()
    
    # Verificar puertos
    print("🔍 Verificando puertos...")
    puerto_ws_libre = verificar_puerto(8765)
    puerto_front_libre = verificar_puerto(5173)
    
    print(f"  Puerto 8765 (WebSocket): {'✓ Libre' if puerto_ws_libre else '✗ Ocupado'}")
    print(f"  Puerto 5173 (Frontend):  {'✓ Libre' if puerto_front_libre else '✗ Ocupado'}")
    
    if not puerto_ws_libre or not puerto_front_libre:
        print("\n⚠️ Algunos puertos siguen ocupados. Esperando 3 segundos...")
        time.sleep(3)
    
    print("\n✓ Sistema listo para iniciar")
    print("\nEjecutando iniciar_sistema.py...\n")
    print("="*70 + "\n")
    
    # Iniciar el sistema
    subprocess.run([sys.executable, "iniciar_sistema.py"])

if __name__ == "__main__":
    main()
