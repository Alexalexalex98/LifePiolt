import { File } from 'expo-file-system';

import { fmtBytes } from '@/lib/docCheck';
import { weekdayShortDate } from '@/lib/format';
import { WARRANTY_FOLDER, docName, type Purchase } from '@/lib/warranty';
import { useLife } from '@/store/life';
import { useWarranty } from '@/store/warranty';

/** Il documento di una garanzia: il PDF, oppure la foto se il PDF non è riuscito. */
export function docOf(p: Purchase): { uri: string; name: string } | null {
  const uri = p.pdf ?? p.pages[0]; return uri ? { uri, name: p.pdf ? docName(p) : docName(p).replace(/\.pdf$/, '.jpg') } : null;
}
/** Mette (o aggiorna) il documento nella cartella «Garanzie» di LifeDrive. `id`: il file di LifeDrive da cui si è partiti, che viene sostituito. */
export function putInDrive(p: Purchase, id?: string): void {
  const d = docOf(p); if (!d) return; const life = useLife.getState();
  const old = life.drive.find((f) => f.id === id) ?? life.drive.find((f) => f.uri === d.uri);
  if (old) { useLife.setState((s) => ({ drive: s.drive.map((f) => (f.id === old.id ? { ...f, n: d.name, uri: d.uri, folder: WARRANTY_FOLDER, tag: 'Garanzie', tagChecked: true, photo: undefined } : f)) })); return; }
  let size = '—'; try { size = fmtBytes(new File(d.uri).size ?? 0) || '—'; } catch { /* dimensione non nota */ }
  life.addFile({ n: d.name, s: size, folder: WARRANTY_FOLDER, date: weekdayShortDate(), uri: d.uri, src: 'Garanzia', tag: 'Garanzie', tagChecked: true });
}
/** Le garanzie salvate prima stavano in «Ricevute»: si spostano nella loro cartella. */
export function tidyWarranties(): void {
  const drive = useLife.getState().drive;
  for (const p of useWarranty.getState().items) if (drive.some((f) => f.uri && f.uri === p.pdf && f.folder !== WARRANTY_FOLDER)) putInDrive(p);
}
/** Toglie la garanzia e il suo documento dall'app. */
export function dropWarranty(p: Purchase): void {
  const d = docOf(p); useWarranty.getState().remove(p.id);
  if (d) for (const f of useLife.getState().drive.filter((x) => x.uri === d.uri && x.folder === WARRANTY_FOLDER)) useLife.getState().delFile(f.id);
}
