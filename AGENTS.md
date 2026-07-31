# 🌤️ Weather Portfolio App - Agents Guide

## 📖 Descripción del Proyecto

Aplicación web de clima (tipo portafolio/classic weather app) construida **100% en el frontend**. No requiere backend. La aplicación consume directamente una API de clima de terceros (OpenWeatherMap) para mostrar el clima actual y el pronóstico extendido. El diseño debe ser de alta gama, fluido y responsivo, enfocado en destacar habilidades de frontend moderno.

## 🛠️ Tech Stack

- **Framework:** Angular (última versión, usando Standalone Components y Signals).
- **Estilos:** Tailwind CSS.
- **Smooth Scrolling:** Lenis (`@darkroomengineering/lenis` o `lenis`).
- **Animaciones:** GSAP (para micro-interacciones y transiciones de entrada).
- **Íconos:** Lucide-Angular.
- **HTTP Client:** `provideHttpClient` nativo de Angular.


## 🏛️ Clean Architecture: Estructura de Carpetas

El código fuente se divide estrictamente en tres capas. La regla de dependencia es: _Presentación -> Dominio <- Infraestructura_. El Dominio NUNCA depende de Angular.

```text
src/
├── app/
│   
├── core/
│ 
│   
├── domain/                 # CAPA 1: DOMINIO (Puro TypeScript, sin Angular)
│   
│   
│   
├── models/             # Entidades (Weather, Forecast, City)
│   
│   
│   
├── repositories/       # Interfaces abstractas (IWeatherRepository)
│   
│   
│   
└── use-cases/          # Casos de uso (GetWeatherByCityUseCase)
│   
│   
│
│   
│   
├── infrastructure/    # CAPA 2: INFRAESTRUCTURA (Implementaciones técnicas)
│   
│   
│   
├── api/                # WeatherApiService (HttpClient de Angular)
│   
│   
│   
├── mappers/            # Mappers (API Response -> Domain Models)
│   
│   
│   
└── repositories/       # Implementaciones (WeatherRepositoryImpl)
│   
│   
│
│   
│   
└── presentation/           # CAPA 3: PRESENTACIÓN (Angular + UI)
│   
│       
├── components/         # Componentes UI puros (WeatherCard, SearchBar)
│   
│       
├── pages/              # Páginas (HomePage)
│   
│       
└── state/              # ViewModels/State (WeatherStore usando Signals)
│   
│
│   
└── app.component.ts            # Root component (Inicializa Lenis aquí)
└── environments/    
└── environment.ts              # API Keys y URLs
```

## 🔌 Flujo de Clean Architecture

1. **UI (Presentation):** El usuario busca una ciudad. El componente llama al `WeatherStore` (Signals).
2. **State (Presentation):** El `WeatherStore` invoca el `GetWeatherByCityUseCase`.
3. **Use Case (Domain):** Ejecuta la lógica de negocio y llama a la interfaz `IWeatherRepository`.
4. **Repository Impl (Infrastructure):** La implementación inyecta `HttpClient`, hace la petición a OpenWeatherMap, recibe el JSON y usa un `Mapper` para convertirlo en un Modelo de Dominio puro.
5. **Retorno:** El modelo de dominio regresa al Store, que actualiza el Signal. Angular re-renderiza la UI.

## 🔑 Inyección de Dependencias (DI)

En `app.config.ts` (o `main.ts`), se debe configurar la DI de Angular para vincular las interfaces del dominio con las implementaciones de infraestructura:

```typescript
// Ejemplo de configuración en app.config.ts
{ provide: WEATHER_REPOSITORY_TOKEN, useClass: WeatherRepositoryImpl }
```

## ✨ Características Clave a Implementar

1. **Búsqueda y Geolocalización:** Búsqueda por texto + `navigator.geolocation` al cargar.
2. **Diseño Dinámico:** Tailwind aplicará clases condicionales para cambiar el fondo según el clima.
3. **Smooth Scrolling:** Lenis inicializado en el `ngOnInit` del `AppComponent` y destruido en `ngOnDestroy`.
4. **Loading & Error States:** Skeletons loaders usando Tailwind y manejo de errores con toasts.
5. **Signals Puros:** Usar `signal()`, `computed()` y `effect()` para todo el manejo de estado de la UI. No usar RxJS en los componentes (solo en el HttpClient si es estrictamente necesario, mapeando a Signals).

## 📜 Reglas para el Agente / Desarrollador

- **Cero dependencias de Angular en la carpeta `domain/`.** No importar `@angular/core` ahí. Solo interfaces y tipos de TypeScript.
- **No crear backend ni servidores.** Todo es estático.
- Usar **Standalone Components** y Signals.
- Usar **Mappers** para asegurar que los componentes de UI siempre reciban modelos tipados del dominio, nunca el JSON crudo de la API.
- Asegurar que el diseño sea **Mobile First** con Tailwind.
- Crear test y que pasen todos