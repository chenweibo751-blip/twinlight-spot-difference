// scenes.js — the three twin scenes of the Twinlight atelier, in the order
// they unlock. Each scene paints both panels from one function; `diffs`
// lists every planted difference with the label the ledger shows once found.

import { paintHarbour, HARBOUR_DIFFS } from './scene-harbour.js';
import { paintMarket, MARKET_DIFFS } from './scene-market.js';
import { paintObservatory, OBSERVATORY_DIFFS } from './scene-observatory.js';

export const SCENES = [
  {
    id: 'harbour',
    title: 'Dawn at Café Lumen',
    place: 'Harbour terrace · first light',
    paint: paintHarbour,
    diffs: HARBOUR_DIFFS,
    seconds: 240,
    accent: '#f2b04e',
    blurb: 'Eight differences in the morning light. A gentle first hunt.',
  },
  {
    id: 'market',
    title: 'Lantern Alley at Nine',
    place: 'Night market · after rain',
    paint: paintMarket,
    diffs: MARKET_DIFFS,
    seconds: 270,
    accent: '#f2a65a',
    blurb: 'Nine differences among forty lanterns. Bring the magnifier.',
  },
  {
    id: 'observatory',
    title: "The Astronomer's Greenhouse",
    place: 'Glass dome · deep night',
    paint: paintObservatory,
    diffs: OBSERVATORY_DIFFS,
    seconds: 300,
    accent: '#7fb0d8',
    blurb: 'Ten small differences under Saturn. For patient eyes.',
  },
];
