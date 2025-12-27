// Custom hook for Privy wallet integration with Viem
import { usePrivy, useWallets } from '@privy-io/expo';
import { useState, useCallback, useEffect } from 'react';
import { createWalletViemClient } from '../config/viemConfig';

export const usePrivyWallet = () => {
  const { user, ready, authenticated } = usePrivy();
  const { wallets } = useWallets();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getEmbeddedWallet = useCallback(async () => {
    try {
      setIsLoading(true);
      
      if (!authenticated || !wallets.length) {
        throw new Error('User not authenticated or no wallets available');
      }

      // Find the first embedded wallet
      const embeddedWallet = wallets[0];
      
      // Get the Ethereum provider from the wallet
      const provider = await embeddedWallet.getEthereumProvider();
      
      // Create viem wallet client
      const viemClient = await createWalletViemClient(
        provider,
        embeddedWallet.address as `0x${string}`
      );

      return {
        wallet: embeddedWallet,
        provider,
        viemClient,
        address: embeddedWallet.address,
        chainId: embeddedWallet.chainId,
      };
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : String(err);
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [authenticated, wallets]);

  return {
    getEmbeddedWallet,
    isReady: ready,
    isAuthenticated: authenticated,
    isLoading,
    error,
    user,
    wallets,
  };
};
