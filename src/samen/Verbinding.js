// Samen spelen (Q 1-12): de lijn naar Supabase Realtime, zonder eigen server en zonder extra bibliotheek.
// Supabase Realtime praat het 'Phoenix'-protocol over een websocket. Wij gebruiken alleen 'broadcast':
// berichtjes die meteen doorgaan naar iedereen in dezelfde kamer. Er wordt niets opgeslagen.
//
// Zelfde project en openbare sleutel als de ranglijst (zie systems/Ranglijst.js).
const URL = 'wss://ifvsqfeqopussnuwomfh.supabase.co/realtime/v1/websocket';
const SLEUTEL = 'sb_publishable_Cq09jFKQFhl8_rypsHQP2A_Z_6n-zbf';

export class Verbinding {
  // kamer: de code (bijv. KOEK). opBericht(soort, inhoud) krijgt alles wat anderen sturen.
  constructor(kamer, { opBericht, opStatus }) {
    this.topic = `realtime:coopfighter-${kamer}`;
    this.opBericht = opBericht;
    this.opStatus = opStatus || (() => {});
    this.ref = 0;
    this.joinRef = null;
    this.open = false;     // websocket open
    this.binnen = false;   // in de kamer
    this.gestopt = false;
    this.pogingen = 0;
    this.verbind();
  }

  verbind() {
    if (this.gestopt) return;
    this.opStatus('verbinden');
    const ws = new WebSocket(`${URL}?apikey=${encodeURIComponent(SLEUTEL)}&vsn=1.0.0`);
    this.ws = ws;
    ws.onopen = () => {
      this.open = true;
      this.pogingen = 0;
      this.joinRef = String(++this.ref);
      this.zend({
        topic: this.topic, event: 'phx_join', ref: this.joinRef, join_ref: this.joinRef,
        payload: { config: { broadcast: { self: false, ack: false }, presence: { key: '', enabled: false }, postgres_changes: [], private: false } },
      });
      clearInterval(this.hartslag);
      this.hartslag = setInterval(() => this.zend({ topic: 'phoenix', event: 'heartbeat', payload: {}, ref: String(++this.ref) }), 25000);
    };
    ws.onmessage = (e) => {
      let m;
      try { m = JSON.parse(e.data); } catch (fout) { return; }
      if (m.topic !== this.topic) return;
      if (m.event === 'phx_reply' && m.ref === this.joinRef) {
        if (m.payload && m.payload.status === 'ok') { this.binnen = true; this.opStatus('binnen'); }
        else this.opStatus('fout', m.payload && m.payload.response);
      } else if (m.event === 'broadcast' && m.payload) {
        this.opBericht(m.payload.event, m.payload.payload);
      } else if (m.event === 'phx_error' || m.event === 'phx_close') {
        this.binnen = false;
        try { ws.close(); } catch (fout) { /* al dicht */ }
      } else if (m.event === 'system' && m.payload && m.payload.status === 'error') {
        this.opStatus('fout', m.payload.message);
      }
    };
    ws.onclose = () => {
      this.open = false;
      this.binnen = false;
      clearInterval(this.hartslag);
      if (this.gestopt) return;
      // Lijn weg (tunnel, slechte wifi): rustig opnieuw proberen.
      this.opStatus('weg');
      const wacht = Math.min(8000, 500 * 2 ** this.pogingen++);
      setTimeout(() => this.verbind(), wacht);
    };
    ws.onerror = () => { /* onclose volgt vanzelf */ };
  }

  zend(bericht) {
    if (this.ws && this.ws.readyState === 1) this.ws.send(JSON.stringify(bericht));
  }

  // Stuur iets naar de anderen in de kamer.
  stuur(soort, inhoud) {
    if (!this.binnen) return false;
    this.zend({
      topic: this.topic, event: 'broadcast', ref: String(++this.ref), join_ref: this.joinRef,
      payload: { type: 'broadcast', event: soort, payload: inhoud },
    });
    return true;
  }

  stop() {
    this.gestopt = true;
    clearInterval(this.hartslag);
    if (this.binnen) this.zend({ topic: this.topic, event: 'phx_leave', payload: {}, ref: String(++this.ref), join_ref: this.joinRef });
    try { this.ws.close(); } catch (e) { /* al dicht */ }
  }
}
