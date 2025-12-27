// Hook for smart contract interactions
import { useState, useCallback } from 'react';
import { encodeFunctionData, isAddress, parseEther } from 'viem';

export const useContractWrite = (viemClient: any) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [txHash, setTxHash] = useState<string | null>(null);

  const writeToContract = useCallback(
    async (
      contractAddress: string,
      abi: any[],
      functionName: string,
      args: any[] = [],
      value?: string
    ) => {
      try {
        setIsLoading(true);
        setError(null);

        if (!isAddress(contractAddress)) {
          throw new Error('Invalid contract address');
        }

        // Encode the function call
        const data = encodeFunctionData({
          abi,
          functionName,
          args,
        });

        // Send transaction
        const hash = await viemClient.sendTransaction({
          to: contractAddress,
          data,
          value: value ? parseEther(value) : undefined,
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

  return { writeToContract, isLoading, error, txHash };
};
