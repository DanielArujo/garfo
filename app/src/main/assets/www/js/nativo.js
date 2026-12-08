// Ponte com o Android. No navegador ela não existe, e o app segue funcionando
// com os pontos ajustados à mão.
const N = () => globalThis.GarfoNativo;
const espera = new Map(); let seq = 0;
globalThis.__garfoRetorno = (id, json) => { const f = espera.get(id); espera.delete(id); if (f) { try { f(JSON.parse(json)); } catch { f(null); } } };

export const noApp = () => !!N();

/** Detecta o rosto e o cabelo. Devolve null quando não há detecção disponível. */
export function analisar(dataUrl) {
  if (!N()?.analisar) return Promise.resolve(null);
  return new Promise((ok) => {
    const id = `a${++seq}`, fim = setTimeout(() => { espera.delete(id); ok(null); }, 15000);
    espera.set(id, (r) => { clearTimeout(fim); ok(r); });
    try { N().analisar(id, dataUrl); } catch { clearTimeout(fim); espera.delete(id); ok(null); }
  });
}

/** Compartilha ou copia um texto. Devolve o que aconteceu. */
export async function enviarTexto(titulo, texto) {
  if (N()?.compartilhar) { N().compartilhar(titulo, texto); return 'enviado'; }
  try { await navigator.clipboard.writeText(texto); return 'copiado'; } catch { return 'falhou'; }
}
