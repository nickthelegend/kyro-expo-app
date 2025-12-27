import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { usePrivy, useWallets } from '@privy-io/expo';
import { createWalletViemClient, createPublicViemClient } from '../config/viemConfig';
import { mantleSepolia } from '../config/chains';
import type { WalletClient, PublicClient } from 'viem';

interface WalletContextType {
  address: string | null;
  chainId: number | null;
  isConnected: boolean;
  isLoading: boolean;
  viemWalletClient: WalletClient | null;
  viemPublicClient: PublicClient;
  switchChain: (chainId: number) => Promise<void>;
  refreshWallet: () => Promise<void>;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export const WalletProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { authenticated } = usePrivy();
  const { wallets } = useWallets();
  const [address, setAddress] = useState<string | null>(null);
  const [chainId, setChainId] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [viemWalletClient, setViemWalletClient] = useState<WalletClient | null>(null);
  const [viemPublicClient] = useState<PublicClient>(createPublicViemClient(mantleSepolia.id));

  const refreshWallet = useCallback(async () => {
    if (!authenticated || !wallets || wallets.length === 0) {
      setAddress(null);
      setChainId(null);
      setViemWalletClient(null);
      return;
    }

    try {
      setIsLoading(true);
      const wallet = wallets[0];
      setAddress(wallet.address);
      setChainId(wallet.chainId ? parseInt(wallet.chainId, 10) : mantleSepolia.id);

      // Create viem wallet client
      const provider = await wallet.getEthereumProvider();
      const client = await createWalletViemClient(
        provider,
        wallet.address as `0x${string}`,
        wallet.chainId ? parseInt(wallet.chainId, 10) : mantleSepolia.id
      );
      setViemWalletClient(client);
    } catch (error) {
      console.error('Error refreshing wallet:', error);
    } finally {
      setIsLoading(false);
    }
  }, [authenticated, wallets]);

  const switchChain = useCallback(async (newChainId: number) => {
    if (!wallets || wallets.length === 0) return;

    try {
      setIsLoading(true);
      const wallet = wallets[0];
      await wallet.switchChain(newChainId);
      await refreshWallet();
    } catch (error) {
      console.error('Error switching chain:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, [wallets, refreshWallet]);

  useEffect(() => {
    refreshWallet();
  }, [refreshWallet]);

  return (
    <WalletContext.Provider
      value={{
        address,
        chainId,
        isConnected: !!address,
        isLoading,
        viemWalletClient,
        viemPublicClient,
        switchChain,
        refreshWallet,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
};

export const useWallet = () => {
  const context = useContext(WalletContext);
  if (context === undefined) {
    throw new Error('useWallet must be used within a WalletProvider');
  }
  return context;
};
