// Gerado por scripts/baixar-biblias.js — não edite à mão.
export const VERSOES = [
  { id: "blivre", sigla: "BLIVRE", nome: "Bíblia Livre", credito: "Bíblia Livre (BLIVRE), Copyright © 2018 Diego Santos, Mario Sérgio e Marco Teles. Licença Creative Commons BY 3.0 Brasil. Fonte: ebible.org/porbr2018", carregar: () => require('./blivre.json') },
  { id: "onbv", sigla: "ONBV", nome: "Open Nova Bíblia Viva", credito: "Biblica® Open Nova Bíblia Viva™, Copyright © 2007, 2010 by Biblica, Inc. Licença Creative Commons BY-SA 4.0. A obra original está disponível gratuitamente em www.biblica.com e open.bible. \"Biblica\" é marca registrada da Biblica, Inc. Usado com permissão.", carregar: () => require('./onbv.json') },
  { id: "bpm", sigla: "BPM", nome: "Bíblia Portuguesa Mundial", credito: "Bíblia Portuguesa Mundial (BPM) — domínio público. Fonte: ebible.org/porbrbsl", carregar: () => require('./bpm.json') },
  { id: "blt", sigla: "BLT", nome: "Bíblia Livre Para Todos (NT)", credito: "Bíblia Livre Para Todos (BLT), Copyright © 2022 Free Bible Ministry, Inc. Licença Creative Commons BY-SA 4.0. Fonte: ebible.org/porblt", carregar: () => require('./blt.json') },
];
