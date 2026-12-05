function SectionCard({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800">
      <div className="mb-3 flex items-center gap-2">
        <span className="text-brand-600 dark:text-brand-400">{icon}</span>
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">{title}</h2>
      </div>
      <div className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">{children}</div>
    </div>
  );
}

function EyeIcon() {
  return (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
    </svg>
  );
}

function ChipIcon() {
  return (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
    </svg>
  );
}

const PARAMS = [
  { label: "EAR (Eye Aspect Ratio)", value: "0.20 — 0.35", desc: "Relación de aspecto del ojo. < 0.20 = ojo cerrado." },
  { label: "Umbral de parpadeo", value: "3 fotogramas consecutivos", desc: "Fotogramas con EAR < umbral para contar 1 parpadeo." },
  { label: "Frecuencia de parpadeo", value: "10 — 20 parpadeos/min", desc: "Normal. < 10 = fatiga probable. > 20 posible irritación." },
  { label: "Distancia (IPD)", value: "50 — 75 cm", desc: "Distancia estimada a la pantalla vía distancia interpupilar." },
  { label: "Luminancia", value: "0 — 255", desc: "Brillo ambiental captado por la cámara. Valores extremos = fatiga." },
  { label: "Tiempo de sesión", value: "Continuo", desc: "Tiempo transcurrido desde que inició el monitoreo." },
];

export function AboutPage(): React.JSX.Element {
  return (
    <main id="main-content" className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8 animate-fade-in">
      <h1 className="text-3xl font-bold tracking-tight text-slate-950 dark:text-white">
        Cómo funciona VisualGuard
      </h1>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
        Monitoreo de fatiga visual en tiempo real, todo en tu navegador.
      </p>

      <div className="mt-8 space-y-6">
        <SectionCard title="¿Qué es?" icon={<EyeIcon />}>
          <p>
            VisualGuard analiza tu rostro en tiempo real usando la cámara web para detectar
            signos de fatiga visual mientras trabajas frente a la pantalla. El procesamiento
            ocurre cien por ciento en tu dispositivo — ningún video o imagen sale de tu navegador.
          </p>
        </SectionCard>

        <SectionCard title="¿Cómo funciona?" icon={<ChipIcon />}>
          <ol className="ml-5 list-decimal space-y-2">
            <li>La cámara captura fotogramas a ~30 fps.</li>
            <li>Un modelo de IA (<span className="font-mono text-xs">MediaPipe Face Landmarker</span>) detecta 478 puntos faciales.</li>
            <li>Con esos puntos se calcula el <strong>EAR</strong> (relación de aspecto del ojo) para detectar parpadeos.</li>
            <li>Se estima la <strong>distancia</strong> a la pantalla mediante la distancia interpupilar (IPD).</li>
            <li>Se mide la <strong>luminancia</strong> ambiental desde el fotograma.</li>
            <li>El motor de fatiga combina estas métricas y clasifica el nivel: <em>leve, moderado o severo</em>.</li>
          </ol>
        </SectionCard>

        <SectionCard title="Parámetros que monitorea" icon={<ChipIcon />}>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-700">
                  <th className="pb-2 pr-4 font-medium text-slate-900 dark:text-white">Parámetro</th>
                  <th className="pb-2 pr-4 font-medium text-slate-900 dark:text-white">Rango típico</th>
                  <th className="pb-2 font-medium text-slate-900 dark:text-white">Descripción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
                {PARAMS.map((p) => (
                  <tr key={p.label}>
                    <td className="py-2.5 pr-4 font-mono text-xs text-slate-800 dark:text-slate-200">{p.label}</td>
                    <td className="py-2.5 pr-4 whitespace-nowrap text-slate-600 dark:text-slate-400">{p.value}</td>
                    <td className="py-2.5 text-slate-500 dark:text-slate-400">{p.desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>

        <SectionCard title="Privacidad" icon={<ShieldIcon />}>
          <p>
            Todo el procesamiento facial ocurre <strong>exclusivamente en tu dispositivo</strong>.
            No se envía video, fotogramas, landmarks ni métricas a ningún servidor externo.
            El modelo de IA se descarga una vez y corre localmente en tu navegador.
            Puedes usar VisualGuard sin conexión a internet después de la carga inicial.
          </p>
        </SectionCard>
      </div>
    </main>
  );
}
