// node scripts/gen-seat-layout.mjs src/config/seatLayout.ts
// CSV berisi posisi kursi saja, bukan data pengisi survei.
import {readFileSync, writeFileSync} from 'node:fs';
const lines = readFileSync(new URL('../kursi-3460.csv', import.meta.url), 'utf8').trim().split(/\r?\n/).slice(1);
const groups = Array.from({length:7}, () => new Map());
const seen = new Set();
for (const line of lines) {
  const [area,cat,label,num,gate] = line.split(',');
  const index = Number(cat[4])-1;
  const n = Number(num);
  const key = [area,label,n].join(':');
  if (seen.has(key) || !Number.isInteger(n) || n < 1 || n > (area==='Floor'?75:290)) throw Error(line);
  if (index===3 && (n<145 ? gate!=='B1' : gate!=='A1')) throw Error(line);
  seen.add(key);
  const rows = groups[index];
  if (!rows.has(label)) rows.set(label,[]);
  rows.get(label).push(n);
}
let ts = `// Generated from kursi-3460.csv with scripts/gen-seat-layout.mjs.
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
`;
for (const [i, rows] of groups.entries()) {
  const category = i+1;
  const gates = [1,2,3,5].includes(category) ? ['VIP'] : ['B1','A1'];
  let capacity = 0;
  const data = Array.from(rows, ([label, ns]) => {
    const starts = [], blocks = [];
    capacity += ns.length;
    for (const n of ns.sort((a,b)=>a-b)) {
      if (starts.at(-1)+blocks.at(-1) !== n) { starts.push(n); blocks.push(0); }
      blocks[blocks.length-1]++;
    }
    return {label,starts,blocks};
  });
  const blockNames = Array.from({length:Math.max(...data.map(r=>r.blocks.length))},(_,j)=>'Blok '+(j+1));
  ts += '  {\n    category: '+category+', name: \'CAT '+category+'\', capacity: '+capacity+', verified: false,\n';
  ts += '    gates: '+JSON.stringify(gates)+', numbering: \'ltr\', blockNames: '+JSON.stringify(blockNames)+',\n    rows: [\n';
  for (const row of data) ts += '      '+JSON.stringify(row)+',\n';
  ts += '    ],\n  },\n';
}
ts += `];
export const CATEGORIES = SEAT_LAYOUT.map(c => c.category);
export const ALL_GATES = [...new Set(SEAT_LAYOUT.flatMap(c => c.gates))].sort();
export const TOTAL_CAPACITY = SEAT_LAYOUT.reduce((a,c) => a+c.capacity,0);
`;
writeFileSync(process.argv[2],ts);
