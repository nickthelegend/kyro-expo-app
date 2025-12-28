import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { usePrivy, useEmbeddedEthereumWallet } from '@privy-io/expo';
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
  const { user } = usePrivy();
  const authenticated = !!user;
  const { wallets } = useEmbeddedEthereumWallet();
  const [address, setAddress] = useState<string | null>(null);
  const [chainId, setChainId] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [viemWalletClient, setViemWalletClient] = useState<WalletClient | null>(null);
  const [viemPublicClient] = useState<PublicClient>(createPublicViemClient(mantleSepolia.id));

  // Stabilize the wallet reference by only triggering on address change
  const primaryWallet = wallets?.[0];
  const primaryWalletAddress = primaryWallet?.address;

  const refreshWallet = useCallback(async () => {
    // Prevent running if nothing important changed
    if (!authenticated || !primaryWallet) {
      if (address !== null) { // Only update state if it needs to change
        setAddress(null);
        setChainId(null);
        setViemWalletClient(null);
      }
      return;
    }

    // Avoid re-running if we already have the client for this address
    if (address === primaryWallet.address && viemWalletClient) {
      return;
    }

    try {
      console.log('Refreshing wallet for address:', primaryWallet.address);
      setIsLoading(true);

      setAddress(primaryWallet.address);
      // Default to mantleSepolia if chainId is not available
      setChainId(mantleSepolia.id);

      // Create viem wallet client
      const provider = await primaryWallet.getProvider();
      const client = await createWalletViemClient(
        provider,
        primaryWallet.address as `0x${string}`,
        mantleSepolia.id
      );
      setViemWalletClient(client);
      console.log('Wallet client created successfully');
    } catch (error) {
      console.error('Error refreshing wallet:', error);
    } finally {
      setIsLoading(false);
    }
  }, [authenticated, primaryWalletAddress, address, viemWalletClient]);

  const switchChain = useCallback(async (newChainId: number) => {
    if (!wallets || wallets.length === 0) return;

    try {
      setIsLoading(true);
      const wallet = wallets[0];
      const provider = await wallet.getProvider();
      await provider.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: `0x${newChainId.toString(16)}` }],
      });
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
