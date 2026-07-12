# fatigue-engine

Evalúa métricas numéricas agregadas de fatiga usando reglas puras y deterministas.

- **Entradas:** `FatigueInput` y `FatigueConfig`.
- **Salida:** `FatigueOutput` serializable con estado, puntuación, reglas y recomendaciones.
- **Dependencias:** solo tipos de `src/types`; no depende de React, DOM, MediaPipe ni servicios externos.
