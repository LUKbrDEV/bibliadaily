import Constants, { ExecutionEnvironment } from 'expo-constants';

// true quando o app está rodando dentro do Expo Go (sem pagamentos/anúncios nativos)
export const NO_EXPO_GO = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;
