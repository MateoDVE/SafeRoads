#!/usr/bin/env python3
"""
Helper para simular accidentes y convertir eventos a formato de notificaciones
"""

import sys
from pathlib import Path
import asyncio
import random

# Agregar el directorio al path
sys.path.insert(0, str(Path(__file__).parent / "MetodoSimulacionChoque"))

from sistema_notificaciones import SistemaIoTConNotificaciones
from ModeloSensores import TipoAccidente


class SimuladorAccidentesHelper:
    """Helper para simular accidentes de manera simplificada"""
    
    def __init__(self, servidor_ws: str = "ws://localhost:8765"):
        self.servidor_ws = servidor_ws
        self.vehiculos_activos = []
    
    async def crear_vehiculo(self, id_vehiculo: str = None) -> SistemaIoTConNotificaciones:
        """
        Crea y conecta un vehículo al servidor
        
        Returns:
            Sistema IoT conectado y listo para simular
        """
        if id_vehiculo is None:
            id_vehiculo = f"VEH-{random.randint(100, 999)}"
        
        vehiculo = SistemaIoTConNotificaciones(id_vehiculo, self.servidor_ws)
        await vehiculo.conectar_servidor()
        
        if vehiculo.conectado:
            self.vehiculos_activos.append(vehiculo)
            print(f"✅ Vehículo {id_vehiculo} creado y conectado")
        else:
            print(f"❌ Error conectando vehículo {id_vehiculo}")
        
        return vehiculo
    
    async def simular_impacto(
        self, 
        vehiculo: SistemaIoTConNotificaciones,
        velocidad: float = 60.0,
        severidad: float = 1.5
    ):
        """
        Simula un impacto frontal con velocidad específica
        
        Args:
            vehiculo: Sistema IoT del vehículo
            velocidad: Velocidad en km/h (se asigna al vehículo)
            severidad: Nivel de severidad (0.5 a 2.5)
        
        Returns:
            Evento de accidente generado
        """
        # Establecer velocidad antes de simular
        vehiculo.velocidad_actual = velocidad
        
        # Simular el impacto
        evento = vehiculo.simular_impacto_frontal(severidad=severidad)
        
        if evento:
            print(f"✅ Impacto simulado:")
            print(f"   📍 Ubicación: {evento.latitud:.6f}, {evento.longitud:.6f}")
            print(f"   🚗 Velocidad: {evento.velocidad_impacto:.1f} km/h")
            print(f"   ⚡ Magnitud: {evento.magnitud_aceleracion:.1f} m/s²")
            print(f"   🚨 Severidad: {evento.severidad.value}")
            return evento
        else:
            print("❌ No se generó evento de accidente")
            return None
    
    async def simular_volcadura(
        self,
        vehiculo: SistemaIoTConNotificaciones,
        velocidad: float = 40.0,
        severidad: float = 2.0
    ):
        """Simula una volcadura"""
        vehiculo.velocidad_actual = velocidad
        evento = vehiculo.simular_volcadura(severidad=severidad)
        
        if evento:
            print(f"✅ Volcadura simulada:")
            print(f"   📍 Ubicación: {evento.latitud:.6f}, {evento.longitud:.6f}")
            print(f"   🚗 Velocidad: {evento.velocidad_impacto:.1f} km/h")
            print(f"   ⚡ Magnitud: {evento.magnitud_aceleracion:.1f} m/s²")
            return evento
        return None
    
    async def simular_impacto_lateral(
        self,
        vehiculo: SistemaIoTConNotificaciones,
        velocidad: float = 50.0,
        severidad: float = 1.3
    ):
        """Simula un impacto lateral"""
        vehiculo.velocidad_actual = velocidad
        evento = vehiculo.simular_impacto_lateral(severidad=severidad)
        
        if evento:
            print(f"✅ Impacto lateral simulado:")
            print(f"   📍 Ubicación: {evento.latitud:.6f}, {evento.longitud:.6f}")
            print(f"   🚗 Velocidad: {evento.velocidad_impacto:.1f} km/h")
            print(f"   ⚡ Magnitud: {evento.magnitud_aceleracion:.1f} m/s²")
            return evento
        return None
    
    async def desconectar_todos(self):
        """Desconecta todos los vehículos activos"""
        for vehiculo in self.vehiculos_activos:
            if vehiculo.conectado:
                await vehiculo.desconectar_servidor()
        self.vehiculos_activos.clear()
        print("✅ Todos los vehículos desconectados")


async def demo_simple():
    """Demo simple de uso"""
    print("\n" + "="*70)
    print("DEMO SIMPLE - Sistema de Notificaciones")
    print("="*70 + "\n")
    
    simulador = SimuladorAccidentesHelper()
    
    # Crear vehículo
    print("🚀 Creando vehículo...")
    vehiculo = await simulador.crear_vehiculo("VEH-DEMO-001")
    
    if not vehiculo.conectado:
        print("❌ No se pudo conectar al servidor")
        return
    
    print("\n⏸️  Presiona Enter para simular accidente...")
    input()
    
    # Simular accidente
    print("\n💥 Simulando impacto frontal...")
    await simulador.simular_impacto(
        vehiculo=vehiculo,
        velocidad=85.0,
        severidad=1.8
    )
    
    print("\n🔍 Revisa el navegador para ver la notificación!")
    print("⏳ Esperando 5 segundos...")
    await asyncio.sleep(5)
    
    # Limpiar
    await simulador.desconectar_todos()
    print("\n✅ Demo completada\n")


async def demo_multiple():
    """Demo con múltiples accidentes"""
    print("\n" + "="*70)
    print("DEMO MÚLTIPLE - Varios Accidentes")
    print("="*70 + "\n")
    
    simulador = SimuladorAccidentesHelper()
    
    # Crear 3 vehículos
    print("🚀 Creando vehículos...")
    vehiculos = []
    for i in range(1, 4):
        v = await simulador.crear_vehiculo(f"VEH-{i:03d}")
        vehiculos.append(v)
        await asyncio.sleep(0.5)
    
    print("\n⏸️  Presiona Enter para comenzar simulación...")
    input()
    
    # Simular diferentes tipos de accidentes
    print("\n💥 Simulando accidentes...\n")
    
    print("1️⃣ Impacto frontal...")
    await simulador.simular_impacto(vehiculos[0], velocidad=90.0, severidad=2.0)
    await asyncio.sleep(3)
    
    print("\n2️⃣ Volcadura...")
    await simulador.simular_volcadura(vehiculos[1], velocidad=45.0, severidad=2.2)
    await asyncio.sleep(3)
    
    print("\n3️⃣ Impacto lateral...")
    await simulador.simular_impacto_lateral(vehiculos[2], velocidad=60.0, severidad=1.5)
    
    print("\n🔍 Revisa el navegador - Deberías ver 3 notificaciones!")
    print("⏳ Esperando 5 segundos...")
    await asyncio.sleep(5)
    
    # Limpiar
    await simulador.desconectar_todos()
    print("\n✅ Demo completada\n")


def main():
    """Menú principal"""
    print("\n" + "="*70)
    print("SIMULADOR DE ACCIDENTES - Sistema SafeRoads")
    print("="*70)
    print("\n1. Demo simple (1 accidente)")
    print("2. Demo múltiple (3 accidentes)")
    print("3. Salir\n")
    
    opcion = input("Selecciona una opción: ").strip()
    
    if opcion == "1":
        asyncio.run(demo_simple())
    elif opcion == "2":
        asyncio.run(demo_multiple())
    else:
        print("¡Hasta luego!")


if __name__ == "__main__":
    main()
