"use client";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { onAuthStateChanged, signInAnonymously } from "firebase/auth";
import type Pusher from "pusher-js";
import type { Members, PresenceChannel } from "pusher-js";
import { auth } from "@/lib/firebase";
import {
  clampSpot,
  COURTYARD_CHANNEL,
  isGender,
  MOVE_EVENT,
  spawnFor,
  type Gender,
  type Move,
  type Spot,
} from "@/lib/courtyard";

export type Visitor = Move & { uid: string; name: string };

/** idle: not entered. admin: this browser holds a non-anonymous account, which stays out of the courtyard. */
export type CourtyardStatus = "idle" | "joining" | "joined" | "error" | "admin";

/** The least time between two messages of our own position. */
const SEND_GAP_MS = 200;
/** How often a guest who has not entered looks at who is in the courtyard. */
const WATCH_EVERY_MS = 4000;

/**
 * Remembered in this browser once the visitor has entered the courtyard. Switching language is a full page
 * load, so without it the visitor would drop out of the courtyard and stay out until they pressed the button
 * again on the other language's page.
 */
const JOINED_KEY = "courtyard:joined";
const rememberJoined = () => {
  try {
    localStorage.setItem(JOINED_KEY, "1");
  } catch {}
};
const wasJoined = () => {
  try {
    return localStorage.getItem(JOINED_KEY) === "1";
  } catch {
    return false;
  }
};

/** Remembered too, so that the visitor is asked only once. */
const GENDER_KEY = "courtyard:gender";
const rememberGender = (gender: Gender) => {
  try {
    localStorage.setItem(GENDER_KEY, gender);
  } catch {}
};
const rememberedGender = () => {
  try {
    const gender = localStorage.getItem(GENDER_KEY);
    return isGender(gender) ? gender : null;
  } catch {
    return null;
  }
};

type Ctx = {
  status: CourtyardStatus;
  /** Our own uid once entered. */
  me: string | null;
  /** Who is in the courtyard now, ourselves included. */
  members: { uid: string; name: string }[];
  /** Where each member is heading. Read every frame, so it is a ref and does not re-render. */
  visitors: React.RefObject<Map<string, Visitor>>;
  /** True until the visitor has said their gender, which decides the list their name comes from. */
  needsGender: boolean;
  /** Steps into the courtyard. Does nothing while the gender is unknown: pass it the first time. */
  enter: (gender?: Gender) => void;
  moveTo: (spot: Spot) => void;
};

const CourtyardCtx = createContext<Ctx | null>(null);
export function useCourtyard() {
  const ctx = useContext(CourtyardCtx);
  if (!ctx)
    throw new Error("useCourtyard must be used inside <CourtyardProvider>");
  return ctx;
}

async function idToken() {
  const user = auth.currentUser;
  if (!user) throw new Error("Signed out");
  return user.getIdToken();
}

export function CourtyardProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<CourtyardStatus>("idle");
  const [me, setMe] = useState<string | null>(null);
  const [members, setMembers] = useState<Ctx["members"]>([]);
  const visitors = useRef(new Map<string, Visitor>());
  const pusher = useRef<Pusher | null>(null);
  const meRef = useRef<string | null>(null);
  /** Bumped on every join and leave, so that a slow, outdated join gives up. */
  const attempt = useRef(0);
  const busy = useRef(false);
  const unsent = useRef<Move | null>(null);
  const sending = useRef(false);
  const gender = useRef<Gender | null>(null);
  const [needsGender, setNeedsGender] = useState(true);

  /** keepView: leave what a watching guest sees in place, for the one who is about to enter. */
  const leave = useCallback((keepView = false) => {
    attempt.current++;
    busy.current = false;
    pusher.current?.disconnect();
    pusher.current = null;
    meRef.current = null;
    unsent.current = null;
    setMe(null);
    if (keepView) return;
    visitors.current.clear();
    setMembers([]);
  }, []);

  /** Sends our latest position, one request at a time, so that moves arrive in order. */
  const flush = useCallback(async () => {
    if (sending.current) return;
    sending.current = true;
    while (unsent.current && pusher.current) {
      const move = unsent.current;
      unsent.current = null;
      let ok = false;
      try {
        const res = await fetch("/api/courtyard", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${await idToken()}`,
          },
          body: JSON.stringify({
            ...move,
            socketId: pusher.current?.connection.socket_id,
          }),
        });
        ok = res.ok;
      } catch {}
      // Try again later, unless we have since moved somewhere else.
      if (!ok) unsent.current ??= move;
      await new Promise((r) => setTimeout(r, ok ? SEND_GAP_MS : 1000));
    }
    sending.current = false;
  }, []);

  const moveTo = useCallback(
    (spot: Spot) => {
      const self = meRef.current
        ? visitors.current.get(meRef.current)
        : undefined;
      if (!self) return;
      const move = {
        ...clampSpot(spot),
        at: Math.max(Date.now(), self.at + 1),
      };
      Object.assign(self, move);
      unsent.current = move;
      flush();
    },
    [flush],
  );

  const enter = useCallback(
    async (chosen?: Gender) => {
      if (busy.current) return;
      const as = chosen ?? gender.current ?? rememberedGender();
      if (!as) return;
      gender.current = as;
      rememberGender(as);
      setNeedsGender(false);
      leave(true);
      busy.current = true;
      const mine = attempt.current;
      setStatus("joining");
      const fail = () => {
        if (mine !== attempt.current) return;
        leave();
        setStatus("error");
      };
      try {
        const key = process.env.NEXT_PUBLIC_PUSHER_KEY;
        const cluster = process.env.NEXT_PUBLIC_PUSHER_CLUSTER;
        if (!key || !cluster) throw new Error("Pusher is not configured");

        await auth.authStateReady();
        if (auth.currentUser && !auth.currentUser.isAnonymous) {
          busy.current = false;
          setStatus("admin");
          return;
        }
        const user = auth.currentUser ?? (await signInAnonymously(auth)).user;
        const { default: PusherClient } = await import("pusher-js");
        if (mine !== attempt.current) return;

        const client = new PusherClient(key, {
          cluster,
          channelAuthorization: {
            // The library's own request cannot carry a fresh Firebase token, so make it here.
            customHandler: async ({ socketId, channelName }, callback) => {
              try {
                const res = await fetch("/api/pusher/auth", {
                  method: "POST",
                  headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${await idToken()}`,
                  },
                  body: JSON.stringify({ socketId, channelName, gender: as }),
                });
                if (!res.ok)
                  throw new Error(`Authorization failed: ${res.status}`);
                callback(null, await res.json());
              } catch (e) {
                callback(e as Error, null);
              }
            },
            endpoint: "/api/pusher/auth",
            transport: "ajax",
          },
        });
        pusher.current = client;
        // Without a connection the list of who is here goes stale: say so and offer to try again.
        client.connection.bind("unavailable", fail);
        client.connection.bind("failed", fail);

        const sync = (channel: PresenceChannel) =>
          setMembers(
            Object.keys(channel.members.members).map((uid) => ({
              uid,
              name: visitors.current.get(uid)?.name ?? "",
            })),
          );
        /** Applies a position unless we already know a newer one. */
        const place = (uid: string, move: Move) => {
          const v = visitors.current.get(uid);
          if (v && move.at > v.at)
            Object.assign(v, { u: move.u, v: move.v, at: move.at });
        };

        /** A member starts at the place they last left, if they have one. */
        const add = (uid: string, info?: Partial<Visitor>) => {
          const known = visitors.current.get(uid);
          if (!known)
            visitors.current.set(uid, {
              uid,
              name: info?.name ?? "",
              ...spawnFor(uid),
              at: 0,
            });
          else if (info?.name) known.name = info.name;
          if (
            info?.u !== undefined &&
            info.v !== undefined &&
            info.at !== undefined
          )
            place(uid, { u: info.u, v: info.v, at: info.at });
        };
        const channel = client.subscribe(COURTYARD_CHANNEL) as PresenceChannel;
        channel.bind("pusher:subscription_error", fail);
        // Fires again after a reconnection, with a fresh member list.
        channel.bind("pusher:subscription_succeeded", async (list: Members) => {
          const ids = Object.keys(list.members);
          for (const uid of visitors.current.keys())
            if (!ids.includes(uid)) visitors.current.delete(uid);
          ids.forEach((uid) => add(uid, list.members[uid]));
          meRef.current = user.uid;
          setMe(user.uid);
          sync(channel);
          setStatus("joined");
          rememberJoined();
          try {
            const res = await fetch(`/api/courtyard?ids=${ids.join(",")}`, {
              headers: { Authorization: `Bearer ${await idToken()}` },
            });
            if (res.ok)
              for (const [uid, move] of Object.entries<Move>(await res.json()))
                place(uid, move);
          } catch {
            // Everyone still shows up, at their starting places until they next move.
          }
        });
        channel.bind(
          "pusher:member_added",
          (m: { id: string; info?: Partial<Visitor> }) => {
            add(m.id, m.info);
            sync(channel);
          },
        );
        channel.bind("pusher:member_removed", (m: { id: string }) => {
          visitors.current.delete(m.id);
          sync(channel);
        });
        channel.bind(MOVE_EVENT, ({ uid, ...move }: Move & { uid: string }) =>
          place(uid, move),
        );
      } catch {
        fail();
      }
    },
    [leave],
  );

  // A guest who has not entered (or cannot, like the admin) is not on the presence channel, which needs a
  // sign-in. They still see the visitors in the courtyard and the hall, by asking for the list every so often.
  useEffect(() => {
    if (status === "joining" || status === "joined") return;
    let stop = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    async function look() {
      timer = undefined;
      if (!document.hidden) {
        try {
          const res = await fetch("/api/courtyard/members", {
            cache: "no-store",
          });
          if (res.ok && !stop) {
            const { members: list } = (await res.json()) as {
              members: ({ uid: string; name?: string } & Partial<Move>)[];
            };
            const ids = new Set(list.map((m) => m.uid));
            for (const uid of visitors.current.keys())
              if (!ids.has(uid)) visitors.current.delete(uid);
            for (const m of list) {
              let v = visitors.current.get(m.uid);
              if (!v) {
                v = {
                  uid: m.uid,
                  name: m.name ?? "",
                  ...spawnFor(m.uid),
                  at: 0,
                };
                visitors.current.set(m.uid, v);
              }
              if (
                m.u !== undefined &&
                m.v !== undefined &&
                m.at !== undefined &&
                m.at > v.at
              )
                Object.assign(v, { u: m.u, v: m.v, at: m.at });
            }
            // Only re-render when the people changed, not for every step they take.
            setMembers((old) =>
              old.length === list.length &&
              old.every((o, i) => o.uid === list[i].uid)
                ? old
                : list.map((m) => ({ uid: m.uid, name: m.name ?? "" })),
            );
          }
        } catch {
          // Keep showing what we last saw.
        }
      }
      if (!stop) timer = setTimeout(look, WATCH_EVERY_MS);
    }
    const resume = () => {
      if (!document.hidden && !stop && timer) {
        clearTimeout(timer);
        look();
      }
    };
    look();
    document.addEventListener("visibilitychange", resume);
    return () => {
      stop = true;
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", resume);
    };
  }, [status]);

  // Back on a page of either language after having entered: step in again, so the visitor stays in the
  // one courtyard (the channel is shared by every language) instead of vanishing for the others.
  useEffect(() => {
    if (rememberedGender()) setNeedsGender(false);
    if (wasJoined()) enter();
  }, [enter]);

  // Signing in as someone else (the admin panel, another tab) takes us out of the courtyard.
  useEffect(
    () =>
      onAuthStateChanged(auth, (u) => {
        if (meRef.current && u?.uid !== meRef.current) {
          leave();
          setStatus("idle");
        }
      }),
    [leave],
  );
  useEffect(() => leave, [leave]);

  return (
    <CourtyardCtx.Provider
      value={{ status, me, members, visitors, needsGender, enter, moveTo }}
    >
      {children}
    </CourtyardCtx.Provider>
  );
}
