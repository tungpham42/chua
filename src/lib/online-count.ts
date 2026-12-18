"use client";

import { useEffect, useState } from "react";
import Pusher from "pusher-js";

/**
 * Live "how many people are on the site right now" counter.
 *
 * Every open tab subscribes to one public Pusher channel. Pusher's
 * subscription-counting feature then pushes a `pusher:subscription_count`
 * event to all subscribers whenever someone joins or leaves, so no API route,
 * auth endpoint or database is needed. Unlike presence channels it is not
 * capped at 100 members.
 *
 * Pusher dashboard: App Settings -> enable "Enable subscription counting events".
 */
const CHANNEL = "online-counter";

export type OnlineStatus = "connecting" | "online" | "unavailable";

let client: Pusher | null = null;

function getClient(): Pusher | null {
  if (client) return client;
  const key = process.env.NEXT_PUBLIC_PUSHER_KEY;
  const cluster = process.env.NEXT_PUBLIC_PUSHER_CLUSTER;
  if (!key || !cluster) return null;
  client = new Pusher(key, { cluster });
  return client;
}

export function useOnlineCount(): { count: number | null; status: OnlineStatus } {
  const [count, setCount] = useState<number | null>(null);
  const [status, setStatus] = useState<OnlineStatus>(
    process.env.NEXT_PUBLIC_PUSHER_KEY && process.env.NEXT_PUBLIC_PUSHER_CLUSTER
      ? "connecting"
      : "unavailable",
  );

  useEffect(() => {
    const pusher = getClient();
    if (!pusher) return;

    const channel = pusher.subscribe(CHANNEL);

    const onCount = (data: { subscription_count: number }) => {
      setCount(data.subscription_count);
      setStatus("online");
    };
    const onState = (states: { current: string }) => {
      if (states.current === "unavailable" || states.current === "failed") {
        setStatus("unavailable");
      } else if (states.current === "connecting") {
        setStatus((s) => (s === "online" ? s : "connecting"));
      }
    };

    channel.bind("pusher:subscription_count", onCount);
    pusher.connection.bind("state_change", onState);

    return () => {
      channel.unbind("pusher:subscription_count", onCount);
      pusher.connection.unbind("state_change", onState);
      pusher.unsubscribe(CHANNEL);
    };
  }, []);

  return { count, status };
}
