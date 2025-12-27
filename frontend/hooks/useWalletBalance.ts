// Hook for fetching wallet balance
import { useState, useEffect } from 'react';
import { formatEther } from 'viem';
import { createPublicViemClient } from '../config/viemConfig';

export const useWalletBalance = (address: `0x${string}` | null, chainId?: number) => {
  const [balance, setBalance] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!address) {
      setBalance(null);
      return;
    }

    const fetchBalance = async () => {
      try {
        setIsLoading(true);
        const client = createPublicViemClient(chainId);
        
        const balanceWei = await client.getBalance({ address });
        const balanceEth = formatEther(balanceWei);
        
        setBalance(balanceEth);
        setError(null);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : String(err);
        setError(errorMessage);
        setBalance(null);
      } finally {
        setIsLoading(false);
      }
    };

    fetchBalance();

    // Set up polling to refresh balance every 15 seconds
    const interval = setInterval(fetchBalance, 15000);
    return () => clearInterval(interval);
  }, [address, chainId]);

  return { balance, isLoading, error };
};
