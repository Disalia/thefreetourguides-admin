import { useState, cloneElement } from 'react';
import type { ReactElement } from 'react';

interface CopyToClipboardProps {
  text: string;
  onCopy?: () => void;
  children: ReactElement;
}

const CopyToClipboard = ({ text, onCopy, children }: CopyToClipboardProps) => {
  const [, setCopied] = useState(false);

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      if (onCopy) onCopy();
      
      // Reset copied state after 2 seconds
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    copyToClipboard();
  };

  return cloneElement(children, {
    onClick: handleClick,
  } as Partial<ReactElement>);
};

export default CopyToClipboard;