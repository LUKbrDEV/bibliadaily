// Nomes dos livros (códigos USFM usados pelos arquivos do eBible.org)
export const NOMES = {
  GEN: 'Gênesis', EXO: 'Êxodo', LEV: 'Levítico', NUM: 'Números', DEU: 'Deuteronômio',
  JOS: 'Josué', JDG: 'Juízes', RUT: 'Rute', '1SA': '1 Samuel', '2SA': '2 Samuel',
  '1KI': '1 Reis', '2KI': '2 Reis', '1CH': '1 Crônicas', '2CH': '2 Crônicas',
  EZR: 'Esdras', NEH: 'Neemias', TOB: 'Tobias', JDT: 'Judite', EST: 'Ester',
  '1MA': '1 Macabeus', '2MA': '2 Macabeus', JOB: 'Jó', PSA: 'Salmos', PRO: 'Provérbios',
  ECC: 'Eclesiastes', SNG: 'Cânticos', WIS: 'Sabedoria', SIR: 'Eclesiástico',
  ISA: 'Isaías', JER: 'Jeremias', LAM: 'Lamentações', BAR: 'Baruque', EZK: 'Ezequiel',
  DAN: 'Daniel', HOS: 'Oséias', JOL: 'Joel', AMO: 'Amós', OBA: 'Obadias', JON: 'Jonas',
  MIC: 'Miquéias', NAM: 'Naum', HAB: 'Habacuque', ZEP: 'Sofonias', HAG: 'Ageu',
  ZEC: 'Zacarias', MAL: 'Malaquias',
  MAT: 'Mateus', MRK: 'Marcos', LUK: 'Lucas', JHN: 'João', ACT: 'Atos', ROM: 'Romanos',
  '1CO': '1 Coríntios', '2CO': '2 Coríntios', GAL: 'Gálatas', EPH: 'Efésios',
  PHP: 'Filipenses', COL: 'Colossenses', '1TH': '1 Tessalonicenses', '2TH': '2 Tessalonicenses',
  '1TI': '1 Timóteo', '2TI': '2 Timóteo', TIT: 'Tito', PHM: 'Filemom', HEB: 'Hebreus',
  JAS: 'Tiago', '1PE': '1 Pedro', '2PE': '2 Pedro', '1JN': '1 João', '2JN': '2 João',
  '3JN': '3 João', JUD: 'Judas', REV: 'Apocalipse',
};

const AT_EVANGELICO = ['GEN','EXO','LEV','NUM','DEU','JOS','JDG','RUT','1SA','2SA','1KI','2KI',
  '1CH','2CH','EZR','NEH','EST','JOB','PSA','PRO','ECC','SNG','ISA','JER','LAM','EZK','DAN',
  'HOS','JOL','AMO','OBA','JON','MIC','NAM','HAB','ZEP','HAG','ZEC','MAL'];

const AT_CATOLICO = ['GEN','EXO','LEV','NUM','DEU','JOS','JDG','RUT','1SA','2SA','1KI','2KI',
  '1CH','2CH','EZR','NEH','TOB','JDT','EST','1MA','2MA','JOB','PSA','PRO','ECC','SNG','WIS',
  'SIR','ISA','JER','LAM','BAR','EZK','DAN','HOS','JOL','AMO','OBA','JON','MIC','NAM','HAB',
  'ZEP','HAG','ZEC','MAL'];

const NT = ['MAT','MRK','LUK','JHN','ACT','ROM','1CO','2CO','GAL','EPH','PHP','COL','1TH','2TH',
  '1TI','2TI','TIT','PHM','HEB','JAS','1PE','2PE','1JN','2JN','3JN','JUD','REV'];

export const DEUTEROCANONICOS = ['TOB','JDT','1MA','2MA','WIS','SIR','BAR'];

export function ordemLivros(tradicao) {
  return tradicao === 'catolica' ? [...AT_CATOLICO, ...NT] : [...AT_EVANGELICO, ...NT];
}

export function ehNovoTestamento(codigo) {
  return NT.includes(codigo);
}
