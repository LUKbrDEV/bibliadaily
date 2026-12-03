// Versículos escolhidos para os cards. O texto vem da versão que a pessoa escolheu.
export const TEMAS = [
  { id: 'hoje', nome: 'Hoje', emoji: '☀️' },
  { id: 'ansiedade', nome: 'Ansiedade', emoji: '🕊️' },
  { id: 'gratidao', nome: 'Gratidão', emoji: '🙌' },
  { id: 'forca', nome: 'Força', emoji: '💪' },
  { id: 'familia', nome: 'Família', emoji: '🏡' },
  { id: 'fe', nome: 'Fé', emoji: '✝️' },
  { id: 'paz', nome: 'Paz', emoji: '🌿' },
  { id: 'amor', nome: 'Amor', emoji: '❤️' },
  { id: 'esperanca', nome: 'Esperança', emoji: '🌅' },
];

export const VERSICULOS = {
  ansiedade: ['PHP 4:6-7', 'MAT 6:34', '1PE 5:7', 'PSA 94:19', 'MAT 11:28', 'ISA 41:10', 'PSA 55:22', 'JHN 14:27', 'PSA 34:4'],
  gratidao: ['PSA 107:1', '1TH 5:18', 'PSA 100:4', 'COL 3:17', 'PSA 118:24', 'PSA 103:2', 'JAS 1:17', 'PSA 136:1'],
  forca: ['PHP 4:13', 'ISA 40:31', 'JOS 1:9', 'PSA 46:1', 'NEH 8:10', '2CO 12:9', 'PSA 28:7', 'DEU 31:6', 'ISA 40:29'],
  familia: ['JOS 24:15', 'PRO 22:6', 'PSA 127:3', 'EPH 4:2', 'COL 3:13', 'PRO 31:28', 'PSA 133:1', 'ACT 16:31'],
  fe: ['HEB 11:1', 'MRK 9:23', 'ROM 10:17', 'MAT 17:20', 'PRO 3:5-6', '2CO 5:7', 'MRK 11:24', 'JHN 11:40'],
  paz: ['JHN 14:27', 'ISA 26:3', 'PSA 4:8', 'NUM 6:24-26', 'ROM 15:13', 'PSA 29:11', 'COL 3:15', 'JHN 16:33'],
  amor: ['1CO 13:4', '1JN 4:19', 'JHN 3:16', 'ROM 8:38-39', '1JN 4:8', 'JHN 15:13', '1CO 16:14', 'ROM 5:8'],
  esperanca: ['JER 29:11', 'ROM 8:28', 'LAM 3:22-23', 'PSA 30:5', 'ROM 15:13', 'ISA 43:19', 'PSA 42:11', 'REV 21:4'],
  hoje: ['PSA 23:1', 'PSA 118:24', 'LAM 3:22-23', 'PSA 91:1', 'PRO 16:3', 'PSA 37:5', 'MAT 5:16',
    'PSA 121:1-2', 'ROM 12:12', 'GAL 6:9', 'PSA 19:14', 'ISA 54:10', 'PSA 27:1', 'ZEP 3:17',
    'PSA 16:8', 'MAT 6:33', 'PSA 90:12', 'PSA 143:8', 'PRO 4:23', 'EPH 3:20'],
};

function diaDoAno(d = new Date()) {
  const ini = new Date(d.getFullYear(), 0, 0);
  return Math.floor((d - ini) / 86400000);
}

// Todos os versículos, sem repetir, para o card do dia ir girando ao longo do ano
const TODOS = [...new Set(Object.values(VERSICULOS).flat())];

export function refDoDia(d = new Date()) {
  return TODOS[(diaDoAno(d) + d.getFullYear()) % TODOS.length];
}

export function refAleatoria(tema) {
  const lista = tema && tema !== 'hoje' ? VERSICULOS[tema] : TODOS;
  return lista[Math.floor(Math.random() * lista.length)];
}
