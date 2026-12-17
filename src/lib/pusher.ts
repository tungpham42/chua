import "server-only";
import Pusher from "pusher";

let client: Pusher | undefined;

/** The server's Pusher client, made on first use so that building does not need the keys. */
export function pusher() {
  return (client ??= new Pusher({
    appId: process.env.PUSHER_APP_ID!,
    key: process.env.NEXT_PUBLIC_PUSHER_KEY!,
    secret: process.env.PUSHER_SECRET!,
    cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER!,
    useTLS: true,
  }));
}
