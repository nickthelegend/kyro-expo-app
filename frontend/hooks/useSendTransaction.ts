// Hook for sending transactions
import { useState, useCallback } from 'react';
import { parseEther, isAddress } from 'viem';

export const useSendTransaction = (viemClient: any) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [txHash, setTxHash] = useState<string | null>(null);

  const sendTransaction = useCallback(
    async (
      toAddress: string,
      amountInEth: string,
      chainId?: number
    ) => {
      try {
        setIsLoading(true);
        setError(null);

        // Validate recipient address
        if (!isAddress(toAddress)) {
          throw new Error('Invalid recipient address');
        }

        // Validate amount
        const amount = parseFloat(amountInEth);
        if (isNaN(amount) || amount <= 0) {
          throw new Error('Invalid amount');
        }

        // Send transaction using viem
        const hash = await viemClient.sendTransaction({
          to: toAddress as `0x${string}`,
          value: parseEther(amountInEth),
          chain: chainId,
        });

        setTxHash(hash);
        return hash;
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : String(err);
        setError(errorMessage);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [viemClient]
  );

  return { sendTransaction, isLoading, error, txHash };
};
