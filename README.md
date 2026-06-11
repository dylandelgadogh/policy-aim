# Guía de Instalación de Dependencias

Este documento describe detalladamente los pasos para instalar las dependencias de los tres proyectos de la solución.

---

## 1. Microservicios (Backend)

Ambos microservicios utilizan `npm` para gestionar sus paquetes.

### MS Onboarding
Navega al directorio del microservicio de onboarding e instala sus dependencias:
```bash
cd ms-onboarding
npm install
```

### MS Evaluation
Navega al directorio del microservicio de evaluación e instala sus dependencias:
```bash
cd ms-evaluation
npm install
```

---

## 2. Frontend (front-policy)

El frontend está desarrollado con Vite + Vue y utiliza `pnpm` como gestor de paquetes.

### Paso 1: Instalación Global de pnpm
Si aún no tienes `pnpm` instalado de forma global, ejecute el siguiente comando en la terminal:
```bash
npm install -g pnpm
```

### Paso 2: Instalación de Dependencias del Frontend
Navega al directorio del frontend e instala las dependencias necesarias:
```bash
cd front-policy
pnpm install

pnpm approve-builds
```