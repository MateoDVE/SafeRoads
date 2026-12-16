#!/usr/bin/env python3
"""Script de prueba rápida para verificar notificaciones"""

import sys
from pathlib import Path
import asyncio

# Agregar el directorio de MetodoSimulacionChoque al path
sys.path.insert(0, str(Path(__file__).parent / "MetodoSimulacionChoque"))

from sistema_notificaciones import SistemaIoTConNotificaciones
from ModeloSensores import TipoAccidente

async def main():
    print("\n" + "="*70)
    print("PRUEBA RÁPIDA DE NOTIFICACIONES")
    print("="*70)
    print("\n✓ Asegúrate de que el navegador esté abierto en http://localhost:5173")
    print("✓ El servidor WebSocket debe estar corriendo en ws://localhost:8765\n")
    
    input("Presiona Enter para comenzar...")
    
    # Crear vehículo y conectar
    print("\n🚀 Creando vehículo de prueba...")
    vehiculo = SistemaIoTConNotificaciones("VEH-TEST-001", "ws://localhost:8765")
    
    print("🔌 Conectando al servidor...")
    await vehiculo.conectar_servidor()
    
    if not vehiculo.conectado:
        print("❌ No se pudo conectar al servidor. Asegúrate de que esté corriendo.")
        return
    
    print("✅ Conectado exitosamente!\n")
    
    # Simular accidente
    print("💥 Simulando accidente...")
    print("   Velocidad: 80 km/h")
    print("   Tipo: Impacto frontal")
    print("   Severidad: ALTA\n")
    
    evento = vehiculo.simular_impacto_frontal(severidad=1.8, velocidad=80.0)
    
    print("✅ ACCIDENTE SIMULADO")
    print(f"   📍 Ubicación: {evento.ubicacion.latitud}, {evento.ubicacion.longitud}")
    print(f"   ⚡ Magnitud: {evento.magnitud_aceleracion:.1f} m/s²")
    print(f"   🚑 Servicios: Ambulancia={evento.servicios_requeridos['ambulancia']}, Policía={evento.servicios_requeridos['policia']}")
    
    print("\n🔍 REVISA EL NAVEGADOR - Deberías ver una notificación!")
    print("\n⏳ Esperando 5 segundos antes de cerrar...")
    await asyncio.sleep(5)
    
    # Desconectar
    await vehiculo.desconectar_servidor()
    print("✅ Prueba completada\n")

if __name__ == "__main__":
    asyncio.run(main())
