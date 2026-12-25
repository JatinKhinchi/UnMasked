import {ScatterplotLayer, ArcLayer} from '@deck.gl/layers';
import {Deck} from '@deck.gl/core';
const l = new ArcLayer({id: 'route', data: [{s: [74.87, 31.63], t: [74.34, 31.52]}], getSourcePosition: d => d.s, getTargetPosition: d => d.t});
console.log('deck.gl layer constructed:', l.constructor.name, l.id, 'Deck class:', typeof Deck);
