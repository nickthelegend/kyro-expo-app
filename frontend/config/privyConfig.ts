// Privy configuration for KyraQuest
import Constants from 'expo-constants';
import { mantleSepolia, supportedChains, defaultChain } from './chains';

export const privyConfig = {
  appId: Constants.expoConfig?.extra?.privyAppId || process.env.EXPO_PUBLIC_PRIVY_APP_ID || '',
  clientId: Constants.expoConfig?.extra?.privyClientId || process.env.EXPO_PUBLIC_PRIVY_CLIENT_ID || '',
  
  config: {
    // Embedded wallet configuration
    embeddedWallets: {
      createOnLogin: 'all-users' as const,
      showWalletLoginFirst: false,
    },
    
    // Login methods
    loginMethods: ['email', 'google', 'twitter'] as const,
    
    // Appearance
    appearance: {
      theme: 'dark' as const,
      accentColor: '#6241E8',
      logo: undefined,
    },
    
    // Chain configuration
    defaultChain: mantleSepolia,
    supportedChains: supportedChains,
  },
};
