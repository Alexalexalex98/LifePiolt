import { Body, Card, Page } from '@/components/ui';
import { NOT_READY_TEXT, type Service } from '@/lib/ready';

/** Schermata onesta per una funzione che non ha ancora il servizio dietro. */
export function NotReady({ service }: { service: Service }) {
  return <Page id="notReady" back title="Non ancora attivo"><Card><Body muted>{NOT_READY_TEXT[service]}</Body></Card></Page>;
}
