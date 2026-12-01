import { useCallback, useEffect, useState } from "react";
import * as signalR from "@microsoft/signalr";
import { DeviceDepending } from "../api/user/connectDevice";

export function usePendingDeviceCount() {
  const [pendingDeviceCount, setPendingDeviceCount] = useState(0);

  const refreshPendingDeviceCount = useCallback(async (devices) => {
    if (Array.isArray(devices)) {
      setPendingDeviceCount(devices.length);
      return;
    }

    try {
      const response = await DeviceDepending();
      setPendingDeviceCount(Array.isArray(response.data) ? response.data.length : 0);
    } catch (err) {
      console.error("Failed to load pending device count:", err);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    const connection = new signalR.HubConnectionBuilder()
      .withUrl(
        import.meta.env.VITE_BASE_URL.replace(/\/api\/?$/, "") +
          "/hubs/notification",
      )
      .withAutomaticReconnect()
      .build();

    const handlePendingDeviceStatus = () => {
      if (!cancelled) refreshPendingDeviceCount();
    };

    connection.on("ReceivePendingDeviceStatus", handlePendingDeviceStatus);
    connection.start().catch((err) => {
      console.error("Failed to connect to pending-device updates:", err);
    });

    // Pending devices expire after the backend's 30-second online window.
    const intervalId = window.setInterval(refreshPendingDeviceCount, 5000);
    refreshPendingDeviceCount();

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
      connection.off("ReceivePendingDeviceStatus", handlePendingDeviceStatus);
      connection.stop().catch((err) => {
        console.error("Failed to stop pending-device updates:", err);
      });
    };
  }, [refreshPendingDeviceCount]);

  return { pendingDeviceCount, refreshPendingDeviceCount };
}
