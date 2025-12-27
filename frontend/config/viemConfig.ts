// Viem client configuration
import { createPublicClient, createWalletClient, custom, http } from 'viem';
import { mantleSepolia, supportedChains } from './chains';

// Create a public client for reading blockchain data
export const createPublicViemClient = (chainId: number = mantleSepolia.id) => {
  const chain = supportedChains.find(c => c.id === chainId) || mantleSepolia;
  
  return createPublicClient({
    chain,
    transport: http(),
  });
};

// Create a wallet client for signing transactions
export const createWalletViemClient = async (
  provider: any,
  address: `0x${string}`,
  chainId: number = mantleSepolia.id
) => {
  const chain = supportedChains.find(c => c.id === chainId) || mantleSepolia;
  
  return createWalletClient({
    account: address,
    chain,
    transport: custom(provider),
  });
};
