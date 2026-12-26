/** Una pagina A4 per ogni immagine (595 × 842 punti = 210 × 297 mm), con un margine di 7 mm che ogni stampante sa rispettare. Modulo PURO.
 *  `unit`: iPhone stampa a 72 punti per pollice e i pixel sono punti; Android usa 96 pixel per pollice, quindi servono i punti veri. */
export function a4Html(jpegBase64: string[], unit: 'px' | 'pt'): string {
  const pages = jpegBase64.map((b) => `<div><img src="data:image/jpeg;base64,${b}"/></div>`).join('');
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>@page{size:595${unit} 842${unit};margin:0}html,body{margin:0;padding:0;background:#fff}div{width:595${unit};height:841${unit};display:flex;align-items:center;justify-content:center;overflow:hidden;page-break-after:always}div:last-child{page-break-after:auto}img{max-width:555${unit};max-height:802${unit}}</style></head><body>${pages}</body></html>`;
}
