import { useState, useEffect } from 'react';
import { CheckCircle, XCircle, AlertTriangle, Info, X } from 'lucide-react';
import { useReducedMotion } from '../utils/accessibility';

let addNotification = null;

export const notify = {
  success: (message) => addNotification?.({ type: 'success', message }),
  error: (message) => addNotification?.({ type: 'error', message }),
  warning: (message) => addNotification?.({ type: 'warning', message }),
  info: (message) => addNotification?.({ type: 'info', message }),
};

export default function NotificationContainer() {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    addNotification = (notification) => {
      const id = Date.now();
      setNotifications((prev) => [...prev, { ...notification, id }]);
      
      setTimeout(() => {
        setNotifications((prev) => prev.filter((n) => n.id !== id));
      }, 5000);
    };

    return () => {
      addNotification = null;
    };
  }, []);

  const removeNotification = (id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2 max-w-md">
      {notifications.map((notification) => (
        <NotificationItem
          key={notification.id}
          {...notification}
          onClose={() => removeNotification(notification.id)}
        />
      ))}
    </div>
  );
}

function NotificationItem({ type, message, onClose }) {
  const prefersReducedMotion = useReducedMotion();
  
  const styles = {
    success: {
      bg: 'bg-green-50',
      border: 'border-green-200',
      text: 'text-green-800',
      icon: <CheckCircle className="w-5 h-5 text-green-600" />,
    },
    error: {
      bg: 'bg-red-50',
      border: 'border-red-200',
      text: 'text-red-800',
      icon: <XCircle className="w-5 h-5 text-red-600" />,
    },
    warning: {
      bg: 'bg-yellow-50',
      border: 'border-yellow-200',
      text: 'text-yellow-800',
      icon: <AlertTriangle className="w-5 h-5 text-yellow-600" />,
    },
    info: {
      bg: 'bg-blue-50',
      border: 'border-blue-200',
      text: 'text-blue-800',
      icon: <Info className="w-5 h-5 text-blue-600" />,
    },
  };

  const style = styles[type] || styles.info;

  return (
    <div
      className={`${style.bg} ${style.border} ${style.text} border-2 rounded-lg p-4 shadow-lg flex items-start gap-3 ${prefersReducedMotion ? '' : 'animate-slide-in-right'} min-w-[320px]`}
      role="alert"
      aria-live="polite"
    >
      <div className="shrink-0 mt-0.5">{style.icon}</div>
      <p className="flex-1 text-sm font-medium">{message}</p>
      <button
        onClick={onClose}
        className="shrink-0 hover:opacity-70 transition-opacity"
        aria-label="Close notification"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
