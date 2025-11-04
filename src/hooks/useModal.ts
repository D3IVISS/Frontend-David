import { useState } from 'react';

interface ModalConfig {
  title: string;
  message: string;
  type: 'alert' | 'confirm';
  onConfirm?: () => void;
  onCancel?: () => void;
}

export const useModal = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [config, setConfig] = useState<ModalConfig>({
    title: '',
    message: '',
    type: 'alert'
  });

  const showAlert = (title: string, message: string) => {
    setConfig({
      title,
      message,
      type: 'alert'
    });
    setIsOpen(true);
  };

  const showConfirm = (title: string, message: string, onConfirm: () => void) => {
    setConfig({
      title,
      message,
      type: 'confirm',
      onConfirm
    });
    setIsOpen(true);
  };

  const closeModal = () => {
    setIsOpen(false);
  };

  const handleConfirm = () => {
    if (config.onConfirm) {
      config.onConfirm();
    }
    closeModal();
  };

  return {
    isOpen,
    config,
    showAlert,
    showConfirm,
    closeModal,
    handleConfirm
  };
};
