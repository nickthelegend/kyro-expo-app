// Custom chain configurations for KyraQuest
import { defineChain } from 'viem';

// Mantle Sepolia Testnet
export const mantleSepolia = defineChain({
  id: 5003,
  name: 'Mantle Sepolia Testnet',
  nativeCurrency: {
    name: 'MNT',
    symbol: 'MNT',
    decimals: 18,
  },
  rpcUrls: {
    default: {
      http: [process.env.EXPO_PUBLIC_MANTLE_RPC_URL || 'https://rpc.sepolia.mantle.xyz'],
    },
  },
  blockExplorers: {
    default: {
      name: 'Mantle Sepolia Explorer',
      url: 'https://explorer.sepolia.mantle.xyz',
    },
  },
  testnet: true,
});

// Ethereum Sepolia
export { sepolia } from 'viem/chains';

// Export all supported chains
export const supportedChains = [mantleSepolia];
export const defaultChain = mantleSepolia;
