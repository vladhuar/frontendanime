// Instrumentación ligera para localizar el consumo de CPU en el Worker.
//
// Solo emite si la variable de runtime PERF_LOG=1. Se lee process.env en cada
// llamada (no al cargar el módulo) porque en Cloudflare Workers process.env se
// rellena en la primera petición. Con PERF_LOG apagado el coste es una
// comprobación de string y performance.now().
//
// Cada línea se emite por separado para que, si la invocación muere por CPU,
// sobrevivan las mediciones ya registradas.

export function perf(scope: string, ms: number, extra?: string): void {
  if (process.env.PERF_LOG !== "1") return;
  console.log(`[perf] ${scope} ${ms.toFixed(2)}ms${extra ? " " + extra : ""}`);
}

/** Devuelve una función que calcula los ms transcurridos desde ahora. */
export function timer(): () => number {
  const t0 = performance.now();
  return () => performance.now() - t0;
}
