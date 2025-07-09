import { useEffect, useState } from 'react';

export default function useFadingText(duration: number = 2000) {
  const [message, setMessage] = useState<string>('');
  const [isVisible, setIsVisible] = useState(false);

  const showMessage = (text: string | null) => {
    if (!text) return;

    setMessage(text);
    setIsVisible(true);
  };

  const hideMessage = () => {
    setIsVisible(false);
    setTimeout(() => setMessage(''), 200);
  };

  useEffect(() => {
    if (isVisible && message) {
      const timer = setTimeout(hideMessage, duration);
      return () => clearTimeout(timer);
    }
  }, [isVisible, message, duration]);

  return { message, isVisible, showMessage, hideMessage };
}
