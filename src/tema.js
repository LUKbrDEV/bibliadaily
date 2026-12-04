import React, { createContext, useContext, useMemo } from 'react';
import { useColorScheme } from 'react-native';

export const CLARO = {
  escuro: false,
  fundo: '#faf7f2',
  superficie: '#ffffff',
  cartao: '#efe8dc',
  texto: '#2b2118',
  suave: '#8a7b6a',
  primaria: '#8b5e34',
  borda: '#e2d8c8',
  destaque: '#f3dfb8', // versículo selecionado
  sombra: 'rgba(60,30,10,0.14)',
};

export const ESCURO = {
  escuro: true,
  fundo: '#14110e',
  superficie: '#221c17',
  cartao: '#2e2620',
  texto: '#f2eadf',
  suave: '#a89785',
  primaria: '#d4a373',
  borda: '#3a3029',
  destaque: '#4a3a24',
  sombra: 'rgba(0,0,0,0.45)',
};

// Cores padrão (usadas fora dos componentes e antes do tema carregar)
export const cores = CLARO;

const TemaCtx = createContext(CLARO);

// modo: 'auto' (segue o celular) | 'claro' | 'escuro'
export function TemaProvider({ modo = 'auto', children }) {
  const sistema = useColorScheme();
  const valor = useMemo(() => {
    const escuro = modo === 'escuro' || (modo === 'auto' && sistema === 'dark');
    return escuro ? ESCURO : CLARO;
  }, [modo, sistema]);
  return <TemaCtx.Provider value={valor}>{children}</TemaCtx.Provider>;
}

export const useCores = () => useContext(TemaCtx);

// Recria os estilos da tela quando o tema muda
export function useEstilos(fabrica) {
  const c = useCores();
  return useMemo(() => fabrica(c), [c]);
}
