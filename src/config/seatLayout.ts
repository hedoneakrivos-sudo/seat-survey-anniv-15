// Generated from kursi-3460.csv with scripts/gen-seat-layout.mjs.
export type NumberingDirection = 'ltr' | 'rtl';
export interface RowDef {
  label: string;
  starts?: number[];
  blocks: number[];
}
export interface CategoryLayout {
  category: number;
  name: string;
  gates: string[];
  numbering: NumberingDirection;
  blockNames: string[];
  rows: RowDef[];
  capacity: number;
  sideGate?: 'B1' | 'A1';
  verified: boolean;
}
export const SEAT_LAYOUT: CategoryLayout[] = [
  {
    category: 1, name: 'CAT 1', capacity: 60, verified: false,
    gates: ["VIP"], numbering: 'ltr', blockNames: ["Blok 1"],
    rows: [
      {"label":"A","starts":[1],"blocks":[30]},
      {"label":"B","starts":[1],"blocks":[30]},
    ],
  },
  {
    category: 2, name: 'CAT 2', capacity: 356, verified: false,
    gates: ["VIP"], numbering: 'ltr', blockNames: ["Blok 1","Blok 2","Blok 3","Blok 4"],
    rows: [
      {"label":"C","starts":[1,15,48,66],"blocks":[10,14,14,10]},
      {"label":"D","starts":[1,15,48,65],"blocks":[11,14,14,11]},
      {"label":"E","starts":[1,15,48,64],"blocks":[12,14,14,12]},
      {"label":"F","starts":[1,15,48,63],"blocks":[13,14,14,13]},
      {"label":"G","starts":[1,15,48,65],"blocks":[11,14,14,11]},
      {"label":"H","starts":[15,51],"blocks":[11,11]},
      {"label":"I","starts":[15,53],"blocks":[9,9]},
      {"label":"J","starts":[15,54],"blocks":[8,8]},
      {"label":"K","starts":[15,55],"blocks":[7,7]},
      {"label":"L","starts":[15,56],"blocks":[6,6]},
      {"label":"M","starts":[15,57],"blocks":[5,5]},
      {"label":"N","starts":[15,57],"blocks":[5,5]},
    ],
  },
  {
    category: 3, name: 'CAT 3', capacity: 602, verified: false,
    gates: ["VIP"], numbering: 'ltr', blockNames: ["Blok 1","Blok 2","Blok 3","Blok 4"],
    rows: [
      {"label":"H","starts":[2,63],"blocks":[12,12]},
      {"label":"I","starts":[2,63],"blocks":[12,12]},
      {"label":"J","starts":[2,63],"blocks":[12,12]},
      {"label":"K","starts":[2,63],"blocks":[12,12]},
      {"label":"L","starts":[1,63],"blocks":[13,13]},
      {"label":"M","starts":[1,63],"blocks":[13,13]},
      {"label":"N","starts":[1,63],"blocks":[13,13]},
      {"label":"O","starts":[15,57],"blocks":[5,5]},
      {"label":"P","starts":[15,57],"blocks":[5,5]},
      {"label":"Q","starts":[15,56],"blocks":[6,6]},
      {"label":"R","starts":[15,55],"blocks":[7,7]},
      {"label":"S","starts":[15,54],"blocks":[8,8]},
      {"label":"T","starts":[15,53],"blocks":[9,9]},
      {"label":"U","starts":[15,52],"blocks":[10,10]},
      {"label":"V","starts":[15,52],"blocks":[10,10]},
      {"label":"W","starts":[15,26,39,52],"blocks":[10,12,12,10]},
      {"label":"X","starts":[15,26,39,52],"blocks":[10,12,12,10]},
      {"label":"Y","starts":[15,26,39,52],"blocks":[10,12,12,10]},
      {"label":"Z","starts":[15,26,39,52],"blocks":[10,12,12,10]},
      {"label":"AA","starts":[15,26,39,52],"blocks":[10,12,12,10]},
      {"label":"AB","starts":[15,26,39,52],"blocks":[10,12,12,10]},
      {"label":"AC","starts":[15,26,39,52],"blocks":[10,12,12,10]},
    ],
  },
  {
    category: 4, name: 'CAT 4', capacity: 846, verified: false,
    gates: ["B1","A1"], numbering: 'ltr', blockNames: ["Blok 1","Blok 2","Blok 3","Blok 4","Blok 5","Blok 6"],
    rows: [
      {"label":"A","starts":[3,13,41,234,262,280],"blocks":[9,17,17,17,17,9]},
      {"label":"B","starts":[3,13,41,234,262,280],"blocks":[9,17,17,17,17,9]},
      {"label":"C","starts":[3,13,41,234,262,280],"blocks":[9,17,17,17,17,9]},
      {"label":"D","starts":[2,13,40,234,261,280],"blocks":[10,18,18,18,18,10]},
      {"label":"E","starts":[2,13,39,234,260,280],"blocks":[10,19,19,19,19,10]},
      {"label":"F","starts":[2,13,39,234,260,280],"blocks":[10,19,19,19,19,10]},
      {"label":"G","starts":[2,13,39,234,260,280],"blocks":[10,19,19,19,19,10]},
      {"label":"H","starts":[1,13,38,234,259,280],"blocks":[11,20,20,20,20,11]},
      {"label":"I","starts":[1,13,37,234,258,280],"blocks":[11,21,21,21,21,11]},
    ],
  },
  {
    category: 5, name: 'CAT 5', capacity: 646, verified: false,
    gates: ["VIP"], numbering: 'ltr', blockNames: ["Blok 1","Blok 2","Blok 3","Blok 4"],
    rows: [
      {"label":"O","starts":[1,63],"blocks":[13,13]},
      {"label":"P","starts":[1,63],"blocks":[13,13]},
      {"label":"Q","starts":[1,63],"blocks":[13,13]},
      {"label":"R","starts":[1,63],"blocks":[13,13]},
      {"label":"S","starts":[2,63],"blocks":[12,12]},
      {"label":"T","starts":[2,63],"blocks":[12,12]},
      {"label":"U","starts":[2,63],"blocks":[12,12]},
      {"label":"V","starts":[3,63],"blocks":[11,11]},
      {"label":"W","starts":[3,63],"blocks":[11,11]},
      {"label":"X","starts":[4,63],"blocks":[10,10]},
      {"label":"Y","starts":[4,63],"blocks":[10,10]},
      {"label":"Z","starts":[5,63],"blocks":[9,9]},
      {"label":"AA","starts":[5,63],"blocks":[9,9]},
      {"label":"AB","starts":[6,63],"blocks":[8,8]},
      {"label":"AC","starts":[6,63],"blocks":[8,8]},
      {"label":"AD","starts":[6,26,39,52],"blocks":[19,12,12,19]},
      {"label":"AE","starts":[7,26,39,52],"blocks":[18,12,12,18]},
      {"label":"AF","starts":[8,26,39,52],"blocks":[17,12,12,17]},
      {"label":"AG","starts":[9,26,43,52],"blocks":[16,8,8,16]},
      {"label":"AH","starts":[10,26,43,52],"blocks":[15,8,8,15]},
      {"label":"AI","starts":[11,26,43,52],"blocks":[14,8,8,14]},
    ],
  },
  {
    category: 6, name: 'CAT 6', capacity: 728, verified: false,
    gates: ["B1","A1"], numbering: 'ltr', blockNames: ["Blok 1","Blok 2","Blok 3","Blok 4","Blok 5","Blok 6","Blok 7"],
    rows: [
      {"label":"A","starts":[59,77,122,133,162,200,224],"blocks":[9,14,10,28,10,14,9]},
      {"label":"B","starts":[59,77,122,133,162,200,224],"blocks":[9,14,10,28,10,14,9]},
      {"label":"C","starts":[59,77,122,133,162,199,224],"blocks":[9,15,10,28,10,15,9]},
      {"label":"D","starts":[59,77,122,133,162,199,224],"blocks":[9,15,10,28,10,15,9]},
      {"label":"E","starts":[59,77,122,133,162,198,216],"blocks":[17,16,10,28,10,16,17]},
      {"label":"F","starts":[59,122,133,162,198,215],"blocks":[34,10,28,10,16,18]},
      {"label":"G","starts":[59,122,133,162,197,215],"blocks":[35,10,28,10,17,18]},
    ],
  },
  {
    category: 7, name: 'CAT 7', capacity: 222, verified: false,
    gates: ["B1","A1"], numbering: 'ltr', blockNames: ["Blok 1","Blok 2","Blok 3","Blok 4","Blok 5"],
    rows: [
      {"label":"H","starts":[59,133,148,196,215],"blocks":[36,13,13,18,18]},
      {"label":"I","starts":[59,133,148,196,215],"blocks":[36,13,13,18,18]},
      {"label":"J","starts":[133,148],"blocks":[13,13]},
    ],
  },
];
export const CATEGORIES = SEAT_LAYOUT.map(c => c.category);
export const ALL_GATES = [...new Set(SEAT_LAYOUT.flatMap(c => c.gates))].sort();
export const TOTAL_CAPACITY = SEAT_LAYOUT.reduce((a,c) => a+c.capacity,0);
