(() => {
  'use strict';
  const level = document.querySelector('#level');
  const grid = document.querySelector('#grid');
  const status = document.querySelector('#status');
  const form = document.querySelector('#questions');
  const names = ['', 'lehte', 'mesatare', 'veshtire'];
  function clearForm() {
    form.replaceChildren();
    status.textContent = '';
  }
  grid.addEventListener('input', clearForm);
  level.addEventListener('change', clearForm);
  function parse(rows) {
    if (rows.length !== 7 || rows.some(row => !/^[A-ZËÇ#]{7}$/.test(row))) {
      throw Error('Duhen 7 rreshta me nga 7 shkronja ose shenja #.');
    }
    const entries = [], used = new Set(), adjacency = new Map();
    let number = 0;
    for (let r = 0; r < 7; r++) for (let c = 0; c < 7; c++) {
      if (rows[r][c] === '#') continue;
      let numbered = false;
      for (const [d, dr, dc] of [['h', 0, 1], ['v', 1, 0]]) {
        const before = rows[r-dr]?.[c-dc];
        if (before && before !== '#') continue;
        const positions = [];
        let a = '';
        for (let y=r,x=c; rows[y]?.[x] && rows[y][x] !== '#'; y+=dr,x+=dc) {
          a += rows[y][x];
          positions.push(y*7+x);
        }
        if (a.length === 1) continue;
        if (a.length < 3 || used.has(a)) throw Error('Kontrollo fjalën '+a+'. Duhen fjalë të ndryshme me të paktën tri shkronja.');
        if (!numbered) { number++; numbered = true; }
        const index = entries.length;
        entries.push({n:number, r, c, d, a, q:''});
        used.add(a);
        for (const pos of positions) {
          if (!adjacency.has(pos)) adjacency.set(pos, []);
          adjacency.get(pos).push(index);
        }
      }
    }
    if (entries.length < 2 || adjacency.size !== rows.join('').replaceAll('#','').length) throw Error('Rrjeta ka katrorë të izoluar ose shumë pak fjalë.');
    const seen = new Set([0]);
    for (const i of seen) for (const group of adjacency.values()) {
      if (group.includes(i)) group.forEach(j => seen.add(j));
    }
    if (seen.size !== entries.length) throw Error('Të gjitha fjalët duhet të lidhen përmes kryqëzimeve.');
    return entries;
  }
  document.querySelector('#check').addEventListener('click', () => {
    clearForm();
    try {
      const rows = grid.value.trim().normalize('NFC').toUpperCase().split(/\r?\n/).map(row => row.trim());
      const entries = parse(rows);
      const l = Number(level.value);
      const existing = window['FJALEKRYQ_'+l];
      if ([1,2,3].some(k => window['FJALEKRYQ_'+k].some(p=>p.grid.join('')===rows.join('')))) throw Error('Kjo rrjetë ekziston. Ndrysho zgjidhjen.');
      const number = Math.max(0,...existing.map(p=>p.number))+1;
      const puzzle = {id:l+'-'+String(number).padStart(3,'0'),level:l,number,grid:rows,entries};
      for (const entry of entries) {
        const label = document.createElement('label');
        label.className = 'label';
        label.textContent = entry.n+'. '+(entry.d==='h'?'Horizontale':'Vertikale')+' · '+entry.a;
        const input = document.createElement('input');
        input.className = 'field'; input.required = true; input.placeholder='Pyetja në shqip';
        label.append(input); form.append(label);
      }
      const button = document.createElement('button');
      button.className='btn primary'; button.textContent='Shkarko '+names[l]+'.js';
      form.append(button);
      status.textContent='Sfida '+number+' · '+entries.length+' pyetje';
      form.onsubmit = event => {
        event.preventDefault();
        const inputs = [...form.querySelectorAll('input')];
        if (inputs.some(input=>!input.value.trim())) {status.textContent='Plotëso secilën pyetje.';return;}
        entries.forEach((entry,i)=>entry.q=inputs[i].value.trim());
        const updated = [...existing,puzzle];
        const file = new Blob(['window.FJALEKRYQ_'+l+' = '+JSON.stringify(updated,null,2)+';\n'],{type:'text/javascript;charset=utf-8'});
        const link=document.createElement('a');
        link.href=URL.createObjectURL(file); link.download=names[l]+'.js'; link.click();
        setTimeout(()=>URL.revokeObjectURL(link.href),1000);
        status.textContent='Skedari përmban '+updated.length+' sfida. Zëvendëso skedarin e nivelit dhe rihap editorin për sfidën pasuese.';
      };
    } catch(error) { status.textContent = error.message; }
  });
})();
