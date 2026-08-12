import { useQueryClient } from "@tanstack/react-query";
import { WifiOff } from "lucide-react";
import { useEffect, useState } from "react";

import "./connection-status.css";

export function ConnectionStatus() {
  const queryClient = useQueryClient();
  const [online, setOnline] = useState(() => navigator.onLine);

  useEffect(() => {
    const handleOffline = () => setOnline(false);
    const handleOnline = () => {
      setOnline(true);
      void queryClient.invalidateQueries();
    };

    window.addEventListener("offline", handleOffline);
    window.addEventListener("online", handleOnline);
    return () => {
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("online", handleOnline);
    };
  }, [queryClient]);

  if (online) return null;

  return (
    <div className="connection-status" role="status">
      <WifiOff aria-hidden="true" size={16} />
      Çevrimdışısın. Kayıtları değiştirmeden önce bağlantını kontrol et.
    </div>
  );
}
