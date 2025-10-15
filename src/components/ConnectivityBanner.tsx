import { useOfflineDetection } from '@/hooks/useOfflineDetection';
import { Wifi, WifiOff, AlertTriangle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

export const ConnectivityBanner = () => {
  const { isOnline } = useOfflineDetection();

  if (isOnline) {
    return null; // Não mostrar banner quando online
  }

  return (
    <Alert variant="destructive" className="rounded-none border-0 border-b">
      <WifiOff className="h-4 w-4" />
      <AlertDescription className="flex items-center gap-2">
        <span>Você está offline. Algumas funcionalidades podem não estar disponíveis.</span>
        <div className="flex items-center gap-1 text-xs">
          <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
          <span>Sem conexão</span>
        </div>
      </AlertDescription>
    </Alert>
  );
};
