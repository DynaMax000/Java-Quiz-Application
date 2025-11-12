import { useState } from 'react';

export function useConfirmDialog() {
  const [isOpen, setIsOpen] = useState(false);
  const [data, setData] = useState(null);
  const [onConfirmCallback, setOnConfirmCallback] = useState(null);

  const open = (itemData, callback) => {
    setData(itemData);
    setOnConfirmCallback(() => callback);
    setIsOpen(true);
  };

  const close = () => {
    setIsOpen(false);
    setData(null);
    setOnConfirmCallback(null);
  };

  const confirm = () => {
    if (onConfirmCallback) {
      onConfirmCallback(data);
    }
    close();
  };

  return {
    isOpen,
    data,
    open,
    close,
    confirm,
  };
}
