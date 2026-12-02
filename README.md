# VisualGuard AI — Monitor de Fatiga Visual

Aplicación web que analiza el rostro a través de la cámara para detectar signos de fatiga visual mientras trabajas frente a la pantalla. Calcula parpadeos, distancia, iluminación y duración de la sesión, y alerta cuando conviene descansar.

## ¿Qué hace?

| Función | Descripción |
|---|---|
| Detección de parpadeo | Eye Aspect Ratio (EAR) sobre 468 landmarks faciales; cuenta parpadeos por minuto |
| Medición de distancia | Estima distancia ojo-pantalla con IPD calibrado a 50 cm |
| Análisis de luz | Luminancia ambiente muestreada en un canvas 8x8 |
| Temporizador de sesión | Cuenta el tiempo efectivo solo mientras la cámara está activa |
| Evaluación de fatiga | Motor de reglas determinista que evalúa las métricas cada 60 segundos |
| Alertas en tiempo real | Recomendaciones según las reglas activadas (órbitos, distancia, luz, sesión) |
| Historial y gráficas | Sesiones guardadas en Supabase y visualizadas con Chart.js |
| PWA | Instalable, con service worker y caché de modelos MediaPipe |
| Picture-in-Picture | Video flotante mientras se usa otra pestaña |
| Dark mode | Tema claro/oscuro persistido en localStorage |
| Modo pausa | Pausa y reanuda la cámara sin perder la sesión |
| Cola offline | Métricas pendientes en localStorage, sincronizadas con Supabase cada 5 minutos |

## Stack tecnológico

| Capa | Tecnología |
|---|---|
| Framework | React 18 |
| Lenguaje | TypeScript 5.8 |
| Bundler | Vite 7 |
| Estilos | Tailwind CSS 4 |
| Visión por computadora | MediaPipe Tasks Vision 0.10 (delegate CPU) |
| Gráficas | Chart.js 4.5 |
| Base de datos y autenticación | Supabase 2.56 (Postgres + Auth + RLS) |
| Enrutamiento | React Router 7 |
| PWA | vite-plugin-pwa 1.3 |
| Pruebas | Vitest + Testing Library |

## Arquitectura

Código organizado por funcionalidades en `src/`:

```
src/
├── app/              # Rutas, layout, header y límite de errores
├── components/ui/    # Componentes reutilizables (Button, Card, Badge, Input, Modal...)
├── config/           # Umbrales del motor de fatiga
├── features/
│   ├── auth/         # Autenticación con Supabase
│   ├── dashboard/    # Gráficas del historial de sesiones
│   ├── face-analysis/# Landmarks, EAR, IPD, luma, parpadeos y calibración
│   ├── fatigue-engine/# Evaluación de reglas, timer y componentes de estado
│   ├── metrics/      # Persistencia en Supabase, cola offline y sincronización
│   ├── webcam/       # Ciclo de vida de la cámara y su contexto
│   └── about/        # Página explicativa
├── hooks/            # Dark mode, PWA install y Picture-in-Picture
├── types/            # Tipos compartidos
└── utils/            # Buffer de métricas y logging
```

Flujo principal:

```
 getUserMedia
   → calibración de 10 s (IPD de referencia)
   → requestAnimationFrame + MediaPipe (ImageData, sin WebGL)
   → EAR / distancia / luma por frame
   → evaluateFatigue() cada 60 s (función pura)
   → Supabase: sesiones + metric_aggregates
```

El motor usa `src/config/fatigue.ts`: parpadeo mínimo 10/min, distancia mínima 40 cm, luma mínima 60, sesión crítica a 45 min. El score suma los pesos de las reglas activadas (25/25/20/30) y el estado final es `optimo`, `moderado` o `critico`.
