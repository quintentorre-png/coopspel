// Vijandencodex (Q 3-12): alle vijanden per wereld, in de volgorde waarin je ze tegenkomt.
// Alleen het plaatje en de naam, geen uitleg.
//   id:    naam van de strook in assets/codex/ (gemaakt door tools/codex/maak_codex.py)
//   naam:  zoals de vijand in het spel heet (de namen uit de gesprekken, niet de namen uit de code)
//   map + art (of anim): waar het plaatje vandaan komt (assets/<map>/lijst.json); bestand: losse strook;
//          samen: losse delen naast elkaar (een baas die uit stukken bestaat)
//   soort: de vijandsoort in soorten.js; baas: de sleutel van de baasnaam (ui/BaasNaam.js).
//          Daarmee onthoudt het spel of je hem al gezien hebt (systems/Codex.js).
// geheim: deze wereld staat pas in de codex als je er een vijand van kent (het zwart-witte hoofdstuk is een verrassing).
// gehaald: het level op de kaart (kaart/plekken.js); is die wereld gehaald, dan ken je al zijn vijanden.
// Nieuwe vijand? Regel erbij, dan  python3 tools/codex/maak_codex.py  draaien.
// Eén item per regel laten staan: het script leest dit bestand ook.
export const CODEX = [
  { wereld: 'Nieuw-West', gehaald: 'nieuwwest', kleur: '#3fa39b', vijanden: [
    { id: 'zakenman', naam: 'Zakenmens', map: 'nieuwwest', art: 'vijand_Zakenman2', soort: 'Zakenman' },
    { id: 'meeuw', naam: 'Meeuw', map: 'nieuwwest', art: 'vijand_Meeuw', soort: 'Meeuw' },
    { id: 'winkelwagen', naam: 'Winkelwagen', map: 'nieuwwest', art: 'vijand_Winkelwagen', soort: 'Winkelwagen' },
    { id: 'fatbike', naam: 'Fatbike', map: 'nieuwwest', art: 'vijand_Fatbike', soort: 'Fatbike' },
  ] },
  { wereld: 'Oost', gehaald: 'wonen', kleur: '#8a5ab5', vijanden: [
    { id: 'rat', naam: 'Rat', map: 'oost1', art: 'vijand_Rat', soort: 'Rat' },
    { id: 'speculant', naam: 'Speculant', map: 'oost1', art: 'vijand_Makelaar2', soort: 'Speculant' },
    { id: 'parkiet', naam: 'Parkiet', map: 'oost1', art: 'vijand_Parkiet', soort: 'Parkiet' },
    { id: 'snoek', naam: 'Snoek', map: 'oost1', art: 'vijand_Snoek', soort: 'Snoek' },
    { id: 'huisjeskoe', naam: 'Huisjeskoe', map: 'oost2', art: 'vijand_Huisjeskoe', soort: 'Huisjeskoe' },
    { id: 'melker', naam: 'Huisjesmelker', map: 'oost2', art: 'vijand_Melker', soort: 'Melker' },
    { id: 'karper', naam: 'Karper', map: 'oost2', art: 'vijand_Karper', soort: 'Karper' },
    { id: 'reiger', naam: 'Reiger', map: 'oost2', art: 'vijand_Reiger', soort: 'Reiger' },
    { id: 'huizenbubbel', naam: 'Huizenbubbel', map: 'oost3', art: 'vijand_Huizenbubbel', soort: 'Huizenbubbel' },
    { id: 'baars', naam: 'Baars', map: 'oost3', art: 'vijand_Baars', soort: 'Baars' },
    { id: 'aalscholver', naam: 'Aalscholver', map: 'oost3', art: 'vijand_Aalscholver', soort: 'Aalscholver' },
    { id: 'wurgcontract', naam: 'Wurgcontract', map: 'oost4', art: 'vijand_Wurgcontract', soort: 'Wurgcontract' },
    { id: 'jaknikker', naam: 'Ja-knikker', map: 'oost4', art: 'vijand_Jaknikker', soort: 'Systeemverdediger' },
    { id: 'oude_economie', naam: 'De Oude Economie', map: 'oost5', art: 'baas_hoed_bron', samen: 'baas_hand_links_bron,baas_hoed_bron,baas_hand_rechts_bron', baas: 'oude_economie', groot: true },
  ] },
  { wereld: 'Zuidoost', gehaald: 'zuidoost1', kleur: '#d64045', vijanden: [
    { id: 'gierigaard', naam: 'Gierigaard', map: 'zuidoost1', art: 'vijand_Gierigaard', soort: 'Gierigaard' },
    { id: 'scooter', naam: 'Vieze scooter', map: 'zuidoost1', art: 'vijand_Scooter1', soort: 'Scooter' },
    { id: 'datacentrale', naam: 'Datacentrale', map: 'zuidoost1', art: 'vijand_Datacentrale', soort: 'Datacentrale' },
    { id: 'mister_money', naam: 'Mister Money', map: 'zuidoost1', art: 'vijand_MisterMoney', baas: 'mister_money', soort: 'MisterMoney', groot: true },
    { id: 'rendementdenker', naam: 'Rendementdenker', map: 'zuidoost2', art: 'vijand_Rendementdenker', soort: 'Rendementdenker' },
    { id: 'energieprijs', naam: 'Stijgende energieprijs', map: 'zuidoost2', art: 'vijand_Energieprijs', soort: 'Energieprijs' },
    { id: 'brasem', naam: 'Brasem', map: 'zuidoost2', art: 'vijand_Brasem', soort: 'Brasem' },
    { id: 'olieslurper', naam: 'Olieslurper', map: 'zuidoost3', art: 'vijand_Olievat', soort: 'Olievat' },
    { id: 'lobby', naam: 'Fossiele lobby', map: 'zuidoost3', art: 'vijand_Lobby', soort: 'Lobby' },
    { id: 'snoekbaars', naam: 'Snoekbaars', map: 'zuidoost3', art: 'vijand_Snoekbaars', soort: 'Snoekbaars' },
    { id: 'fossiel', naam: 'Fossiel', map: 'zuidoost4', anim: 'fossiel_lopen', baas: 'fossiel', groot: true },
  ] },
  { wereld: 'Noord', gehaald: 'voedsel', kleur: '#8bbd5a', vijanden: [
    { id: 'hongerhouder', naam: 'Hongerhouder', map: 'noord1', art: 'vijand_Snoepmech_a', soort: 'Snoepmech' },
    { id: 'verleidvlieger', naam: 'Verleidvlieger', map: 'noord1', art: 'vijand_Bonusfolder', soort: 'Bonusfolder' },
    { id: 'voedselverspillers', naam: 'De Voedselverspillers', map: 'noord1', art: 'vijand_Voedselverspillers', baas: 'voedselverspillers', soort: 'Voedselverspillers', groot: true },
    { id: 'kiloknaller', naam: 'Kiloknaller', map: 'noord2', art: 'vijand_Kiloknaller_a', soort: 'Kiloknaller' },
    { id: 'overdatumbak', naam: 'Overdatumbak', map: 'noord2', art: 'vijand_Container', soort: 'Container' },
    { id: 'opschaler', naam: 'Eindeloze opschaler', map: 'noord3', art: 'vijand_Opschaler_a', soort: 'Opschaler' },
    { id: 'dwarsligger', naam: 'Dwarsligger', map: 'noord3', art: 'vijand_Dwarsligger', soort: 'Dwarsligger' },
    { id: 'grondgraaier', naam: 'De Grondgraaier', map: 'noord3', art: 'vijand_Grondgrijper', baas: 'grondgraaier', soort: 'Grondgrijper', groot: true },
    { id: 'gifspuit', naam: 'Gifspuit', map: 'noord4', art: 'vijand_Gifspuit', soort: 'Gifspuit' },
    { id: 'grote_graaiers', naam: 'De Grote Graaiers', map: 'noord5', art: 'baas_grijper', baas: 'grote_grijpers', groot: true },
  ] },
  { wereld: 'Centraal tot Zuid', gehaald: 'centraal3', kleur: '#f2b33d', vijanden: [
    { id: 'geldwolf', naam: 'Geldwolf', map: 'centraal1', art: 'vijand_Geldwolf', soort: 'Geldwolf' },
    { id: 'geldgraaier', naam: 'Geldgraaier', map: 'centraal3', art: 'vijand_Geldgraaier1', soort: 'Geldgraaier' },
    { id: 'status_quo', naam: 'Status Quo', map: 'centraal3', bestand: 'centraal3/statusquo/statusquo_f1_stil.png', baas: 'status_quo', groot: true },
  ] },
  { wereld: 'De Angst', gehaald: 'westpoort', geheim: true, kleur: '#9a96a3', vijanden: [
    { id: 'twijfel', naam: 'Twijfel', map: 'ceremonie', art: 'vijand_Twijfel', soort: 'Twijfel' },
    { id: 'paniekzaaier', naam: 'Paniekzaaier', map: 'ceremonie', art: 'vijand_Paniekzaaier', soort: 'Paniekzaaier' },
    { id: 'doemscroller', naam: 'Doemscroller', map: 'ceremonie', art: 'vijand_Doemscroller', soort: 'Doemscroller' },
    { id: 'wantrouwen', naam: 'Het Wantrouwen', map: 'ceremonie', art: 'vijand_Wantrouwen', soort: 'Wantrouwen' },
  ] },
];
