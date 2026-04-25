import { useState } from 'react';

interface UseCopyToClipboardProps {
  onSuccess?: () => void;
  onError?: () => void;
}

const useCopyToClipboard = ({ onSuccess, onError }: UseCopyToClipboardProps = {}) => {
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const copyToClipboard = async (text: string) => {
    try {
      if (!navigator.clipboard) {
        throw new Error('Clipboard API not available');
      }
      
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setError(null);
      if (onSuccess) onSuccess();
      
      // Reset copied state after 2 seconds
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      setCopied(false);
      setError(err instanceof Error ? err : new Error('Failed to copy text'));
      if (onError) onError();
    }
  };

  return { copied, error, copyToClipboard };
};

export default useCopyToClipboard;