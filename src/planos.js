import { ordemLivros, ehNovoTestamento } from './livros';

// Número de capítulos de cada livro
export const CAPITULOS = {
  GEN: 50, EXO: 40, LEV: 27, NUM: 36, DEU: 34, JOS: 24, JDG: 21, RUT: 4, '1SA': 31, '2SA': 24,
  '1KI': 22, '2KI': 25, '1CH': 29, '2CH': 36, EZR: 10, NEH: 13, TOB: 14, JDT: 16, EST: 10,
  '1MA': 16, '2MA': 15, JOB: 42, PSA: 150, PRO: 31, ECC: 12, SNG: 8, WIS: 19, SIR: 51,
  ISA: 66, JER: 52, LAM: 5, BAR: 6, EZK: 48, DAN: 12, HOS: 14, JOL: 3, AMO: 9, OBA: 1,
  JON: 4, MIC: 7, NAM: 3, HAB: 3, ZEP: 3, HAG: 2, ZEC: 14, MAL: 4,
  MAT: 28, MRK: 16, LUK: 24, JHN: 21, ACT: 28, ROM: 16, '1CO': 16, '2CO': 13, GAL: 6, EPH: 6,
  PHP: 4, COL: 4, '1TH': 5, '2TH': 3, '1TI': 6, '2TI': 4, TIT: 3, PHM: 1, HEB: 13, JAS: 5,
  '1PE': 5, '2PE': 3, '1JN': 5, '2JN': 1, '3JN': 1, JUD: 1, REV: 22,
};

export const PLANOS = [
  { id: 'salmos30', nome: 'Salmos em 30 dias', descricao: 'Cinco salmos por dia para orar e louvar.', emoji: '🎵', dias: 30, livros: () => ['PSA'], premium: false },
  { id: 'proverbios31', nome: 'Provérbios em 31 dias', descricao: 'Um capítulo de sabedoria por dia.', emoji: '🦉', dias: 31, livros: () => ['PRO'], premium: false },
  { id: 'evangelhos40', nome: 'Os Evangelhos em 40 dias', descricao: 'A vida de Jesus em Mateus, Marcos, Lucas e João.', emoji: '✝️', dias: 40, livros: () => ['MAT', 'MRK', 'LUK', 'JHN'], premium: true },
  { id: 'nt90', nome: 'Novo Testamento em 90 dias', descricao: 'Cerca de 3 capítulos por dia.', emoji: '📜', dias: 90, livros: (t) => ordemLivros(t).filter(ehNovoTestamento), premium: true },
  { id: 'biblia365', nome: 'Bíblia em 1 ano', descricao: 'A Bíblia inteira, do Gênesis ao Apocalipse.', emoji: '📖', dias: 365, livros: (t) => ordemLivros(t), premium: true },
];

// Divide os capítulos do plano em dias: [[{livro,cap},...], ...]
export function diasDoPlano(plano, tradicao) {
  const caps = [];
  for (const l of plano.livros(tradicao)) {
    for (let c = 1; c <= (CAPITULOS[l] || 0); c++) caps.push({ livro: l, cap: c });
  }
  const dias = [];
  for (let d = 0; d < plano.dias; d++) {
    const ini = Math.floor((d * caps.length) / plano.dias);
    const fim = Math.floor(((d + 1) * caps.length) / plano.dias);
    dias.push(caps.slice(ini, fim));
  }
  return dias;
}
