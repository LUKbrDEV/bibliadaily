// Fontes dos cards (Google Fonts, licença livre OFL). As 3 últimas são Premium.
import { useFonts } from 'expo-font';
import { PlayfairDisplay_700Bold } from '@expo-google-fonts/playfair-display';
import { Montserrat_600SemiBold } from '@expo-google-fonts/montserrat';
import { Lora_500Medium_Italic } from '@expo-google-fonts/lora';
import { Cinzel_600SemiBold } from '@expo-google-fonts/cinzel';
import { DancingScript_700Bold } from '@expo-google-fonts/dancing-script';

// escala: ajusta o tamanho para cada fonte ocupar o card de forma parecida
export const FONTES = [
  { id: 'padrao', nome: 'Padrão', familia: null, escala: 1, premium: false },
  { id: 'elegante', nome: 'Elegante', familia: 'PlayfairDisplay_700Bold', escala: 0.95, premium: false },
  { id: 'moderna', nome: 'Moderna', familia: 'Montserrat_600SemiBold', escala: 0.9, premium: false },
  { id: 'classica', nome: 'Clássica', familia: 'Lora_500Medium_Italic', escala: 1, premium: true },
  { id: 'antiga', nome: 'Antiga', familia: 'Cinzel_600SemiBold', escala: 0.88, premium: true },
  { id: 'manuscrita', nome: 'Manuscrita', familia: 'DancingScript_700Bold', escala: 1.18, premium: true },
];

export function fontePorId(id) {
  return FONTES.find((f) => f.id === id) || FONTES[0];
}

// Carrega as fontes uma vez, na abertura do app (não trava a tela: até carregar, usa a fonte do sistema)
export function useCarregarFontes() {
  return useFonts({
    PlayfairDisplay_700Bold,
    Montserrat_600SemiBold,
    Lora_500Medium_Italic,
    Cinzel_600SemiBold,
    DancingScript_700Bold,
  });
}
