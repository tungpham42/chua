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
  hashUid,
  isGender,
  MOVE_EVENT,
  PROFILE_EVENT,
  spawnFor,
  type Gender,
  type Move,
  type Profile,
  type Spot,
} from "@/lib/courtyard";
import { clampFloor, isPose, POSE_EVENT, type Pose, type Room, type Stance } from "@/lib/room";

export type Visitor = Move & Profile & { uid: string };

/** What the server says about a member when they join: their name, their last place and their last pose. */
type MemberInfo = Partial<Visitor> & { pose?: unknown };

/** idle: not entered. admin: this browser holds a non-anonymous account, which stays out of the courtyard. */
export type CourtyardStatus = "idle" | "joining" | "joined" | "error" | "admin";

/** How taking a name went. taken: someone else got it first. soon: renamed too fast. */
export type NameResult = "ok" | "taken" | "soon" | "error";

/** The least time between two messages of our own position. */
const SEND_GAP_MS = 200;
/** How often a guest who has not entered looks at who is in the courtyard. */
const WATCH_EVERY_MS = 4000;
/**
 * How long a page that unmounts its room waits before saying we left it. Moving from one room's page to
 * another (or a remount) calls enterRoom(null) and then enterRoom(next) within the same moment; without the
 * wait the others would see us blink out of the room in between.
 */
const ROOM_LEAVE_DELAY_MS = 400;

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

/**
 * Our own pose, remembered here as well as on the server. The server's copy can miss the last change (a
 * refresh right after sitting down cancels the request), and this one is written the moment we change.
 * It belongs to one visitor: another uid ignores it.
 */
const POSE_KEY = "courtyard:pose";
const rememberPose = (uid: string, pose: Pose) => {
  try {
    localStorage.setItem(POSE_KEY, JSON.stringify({ uid, ...pose }));
  } catch {}
};
const forgetPose = () => {
  try {
    localStorage.removeItem(POSE_KEY);
  } catch {}
};
const rememberedPose = (uid: string): Pose | null => {
  try {
    const raw = localStorage.getItem(POSE_KEY);
    if (!raw) return null;
    const { uid: owner, ...pose } = JSON.parse(raw) as { uid?: unknown } & Partial<Pose>;
    return owner === uid && isPose(pose) ? pose : null;
  } catch {
    return null;
  }
};

type Ctx = {
  status: CourtyardStatus;
  /** Our own uid once entered. */
  me: string | null;
  /** Who is in the courtyard now, ourselves included. */
  members: { uid: string; name: string; gender?: Gender }[];
  /** Where each member is heading. Read every frame, so it is a ref and does not re-render. */
  visitors: React.RefObject<Map<string, Visitor>>;
  /** True until the visitor has said their gender, which decides the list their name comes from. */
  needsGender: boolean;
  /**
   * Steps into the courtyard. Does nothing while the gender is unknown: pass it the first time, with the name
   * picked if there is one. If that name cannot be had, we stay out and the result says why.
   */
  enter: (gender?: Gender, name?: string) => Promise<NameResult>;
  /** Our own gender, once we are in. */
  myGender: Gender | undefined;
  /** Switches our gender, for everyone to see. Resolves to false if it could not be done. */
  changeGender: (gender: Gender) => Promise<boolean>;
  /** Takes a name picked from the suggestions for our gender, for everyone to see. */
  chooseName: (name: string) => Promise<NameResult>;
  /** Gets us a new name from our gender's list, for everyone to see. Resolves to false if it could not be done. */
  resetName: () => Promise<boolean>;
  moveTo: (spot: Spot) => void;
  /** How every member sits or stands in the rooms. Read every frame, so it is a ref and does not re-render. */
  poses: React.RefObject<Map<string, Pose>>;
  /** Bumped when someone sits, stands or changes room (not for every step), so that seat lists redraw. */
  poseVersion: number;
  /** Whether we sit or stand. Visitors start seated. */
  stance: Stance;
  stand: () => void;
  sit: () => void;
  /** Stands up if seated, and walks to a place on the floor of the room we are in. */
  walkTo: (nx: number, z: number) => void;
  /** Says which room we are in now; null when we are in none. Keeps our stance and place. */
  enterRoom: (room: Room | null) => void;
};

const CourtyardCtx = createContext<Ctx | null>(null);
export function useCourtyard() {
  const ctx = useContext(CourtyardCtx);
  if (!ctx)
    throw new Error("useCourtyard must be used inside <CourtyardProvider>");
  return ctx;
}

/**
 * Whether a room's floor has anyone to show: we are in the courtyard ourselves, or others are (a guest who has
 * not entered still sees them, because the provider asks the server for the list every few seconds).
 */
export function useFloorPopulated() {
  const { status, members } = useCourtyard();
  return status === "joined" || members.length > 0;
}

/** A place on a room's floor taken from the uid, so that visitors do not all pile up on one spot. */
const standSpot = (uid: string) => {
  const h = hashUid(uid);
  return { nx: ((h % 1000) / 1000 - 0.5) * 1.2, z: 0.3 + ((h >>> 10) % 100) / 200 };
};

async function idToken() {
  const user = auth.currentUser;
  if (!user) throw new Error("Signed out");
  return user.getIdToken();
}

/** Asks the server to change our profile. */
async function postProfile(
  change: { gender: Gender; name?: string } | { reset: true },
): Promise<{ result: NameResult; profile?: Profile }> {
  try {
    const res = await fetch("/api/courtyard/profile", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${await idToken()}` },
      body: JSON.stringify(change),
    });
    if (res.ok) return { result: "ok", profile: (await res.json()) as Profile };
    return { result: res.status === 409 ? "taken" : res.status === 429 ? "soon" : "error" };
  } catch {
    return { result: "error" };
  }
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
  const poses = useRef(new Map<string, Pose>());
  const [poseVersion, setPoseVersion] = useState(0);
  const [stance, setStance] = useState<Stance>("sit");
  /** Our own pose, kept while we are out of the courtyard so that coming back finds us as we were. */
  const myPose = useRef<Pose>({ room: null, stance: "sit", nx: 0, z: 0, at: 0 });
  const unsentPose = useRef<Pose | null>(null);
  const sendingPose = useRef(false);
  /** The pending "we left the room" message, cancelled when another room is entered straight away. */
  const leavingRoom = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  /**
   * Whether we have sat, stood or walked since this page loaded. Until then, joining picks up the pose the
   * server saved (a page load starts everyone seated, and must not undo how they were standing); after it,
   * what they chose here wins over what was saved.
   */
  const chose = useRef(false);
  /** Whether the saved pose has been looked at already: it is taken once, and from then on our own is the truth. */
  const restored = useRef(false);

  /** keepView: leave what a watching guest sees in place, for the one who is about to enter. */
  const leave = useCallback((keepView = false) => {
    attempt.current++;
    busy.current = false;
    pusher.current?.disconnect();
    pusher.current = null;
    meRef.current = null;
    unsent.current = null;
    unsentPose.current = null;
    setMe(null);
    if (keepView) return;
    visitors.current.clear();
    poses.current.clear();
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

  /** Sends our latest pose, one request at a time and in order, like our position above. */
  const flushPose = useCallback(async () => {
    if (sendingPose.current) return;
    sendingPose.current = true;
    while (unsentPose.current && pusher.current) {
      const pose = unsentPose.current;
      unsentPose.current = null;
      let ok = false;
      try {
        const res = await fetch("/api/courtyard/pose", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${await idToken()}`,
          },
          body: JSON.stringify({ ...pose, socketId: pusher.current?.connection.socket_id }),
        });
        ok = res.ok;
      } catch {}
      if (!ok) unsentPose.current ??= pose;
      await new Promise((r) => setTimeout(r, ok ? SEND_GAP_MS : 1000));
    }
    sendingPose.current = false;
  }, []);

  /** Changes our pose and tells the others. Works before we have joined too: the pose goes out on joining. */
  const setPose = useCallback(
    (change: Partial<Pick<Pose, "room" | "stance" | "nx" | "z">>) => {
      const was = myPose.current;
      const next: Pose = { ...was, ...change, at: Math.max(Date.now(), was.at + 1) };
      const same = (Object.keys(change) as (keyof typeof change)[]).every((k) => was[k] === next[k]);
      if (same) return;
      myPose.current = next;
      if (next.stance !== was.stance) setStance(next.stance);
      if (!meRef.current) return;
      poses.current.set(meRef.current, next);
      rememberPose(meRef.current, next);
      if (next.room !== was.room || next.stance !== was.stance) setPoseVersion((n) => n + 1);
      unsentPose.current = next;
      flushPose();
    },
    [flushPose],
  );

  /** A change the visitor made themselves, as opposed to the page saying which room they are in. */
  const choose = useCallback(
    (change: Partial<Pick<Pose, "stance" | "nx" | "z">>) => {
      chose.current = true;
      setPose(change);
    },
    [setPose],
  );

  const enterRoom = useCallback(
    (room: Room | null) => {
      clearTimeout(leavingRoom.current);
      leavingRoom.current = undefined;
      if (room === null) leavingRoom.current = setTimeout(() => setPose({ room: null }), ROOM_LEAVE_DELAY_MS);
      else setPose({ room });
    },
    [setPose],
  );
  const sit = useCallback(() => choose({ stance: "sit" }), [choose]);
  const stand = useCallback(() => choose({ stance: "stand" }), [choose]);
  const walkTo = useCallback((nx: number, z: number) => choose({ stance: "stand", ...clampFloor({ nx, z }) }), [choose]);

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

  /** Takes on a member's name and gender, unless we already know a newer change. */
  const applyProfile = useCallback((uid: string, profile: Partial<Profile>) => {
    const v = visitors.current.get(uid);
    if (!v || (profile.changedAt ?? 0) < (v.changedAt ?? 0)) return;
    if (profile.name) v.name = profile.name;
    if (isGender(profile.gender)) v.gender = profile.gender;
    if (profile.changedAt) v.changedAt = profile.changedAt;
    // Another tab may have switched us: remember what we are now.
    if (uid === meRef.current && v.gender) {
      gender.current = v.gender;
      rememberGender(v.gender);
    }
    const { name, gender: now } = v;
    setMembers((old) =>
      old.some((m) => m.uid === uid && (m.name !== name || m.gender !== now))
        ? old.map((m) => (m.uid === uid ? { uid, name, gender: now } : m))
        : old,
    );
  }, []);

  /** Changes our profile, and takes on the answer without waiting for the broadcast. */
  const updateProfile = useCallback(
    async (change: Parameters<typeof postProfile>[0]): Promise<NameResult> => {
      const uid = meRef.current;
      if (!uid) return "error";
      const { result, profile } = await postProfile(change);
      if (profile) applyProfile(uid, profile);
      return result;
    },
    [applyProfile],
  );
  const changeGender = useCallback(async (gender: Gender) => (await updateProfile({ gender })) === "ok", [updateProfile]);
  const resetName = useCallback(async () => (await updateProfile({ reset: true })) === "ok", [updateProfile]);
  const chooseName = useCallback(
    async (name: string): Promise<NameResult> =>
      gender.current ? updateProfile({ gender: gender.current, name }) : "error",
    [updateProfile],
  );

  const enter = useCallback(
    async (chosen?: Gender, name?: string): Promise<NameResult> => {
      if (busy.current) return "error";
      const as = chosen ?? gender.current ?? rememberedGender();
      if (!as) return "error";
      // A picked name is taken before anything changes on screen, so that the choice stays up if it fails.
      if (name) {
        busy.current = true;
        try {
          await auth.authStateReady();
          const user = auth.currentUser ?? (await signInAnonymously(auth)).user;
          // The admin's account takes no name: it is turned away below.
          if (user.isAnonymous) {
            const { result } = await postProfile({ gender: as, name });
            if (result !== "ok") return result;
          }
        } catch {
          return "error";
        } finally {
          busy.current = false;
        }
      }
      gender.current = as;
      rememberGender(as);
      setNeedsGender(false);
      leave(true);
      busy.current = true;
      const mine = attempt.current;
      setStatus("joining");
      /** Whether we have been on the channel at least once during this attempt. */
      let everJoined = false;
      const fail = () => {
        if (mine !== attempt.current) return;
        // Keep the picture of the courtyard: the watcher below refreshes it, and clearing it here would
        // make every novice, ours included, vanish at once.
        leave(true);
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
          return "ok";
        }
        const user = auth.currentUser ?? (await signInAnonymously(auth)).user;
        const { default: PusherClient } = await import("pusher-js");
        if (mine !== attempt.current) return "error";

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
        // "unavailable" is only a pause (the network dropped, a phone woke up, a Wi-Fi change): pusher-js
        // retries by itself and the channel resubscribes below, so once we are in we stay in and let it.
        // Only when we never got in is it an error. "failed" means the browser cannot connect at all.
        client.connection.bind("unavailable", () => {
          if (!everJoined) fail();
        });
        client.connection.bind("failed", fail);

        const sync = (channel: PresenceChannel) =>
          setMembers(
            Object.keys(channel.members.members).map((uid) => ({
              uid,
              name: visitors.current.get(uid)?.name ?? "",
              gender: visitors.current.get(uid)?.gender,
            })),
          );
        /** Applies a position unless we already know a newer one. */
        const place = (uid: string, move: Move) => {
          const v = visitors.current.get(uid);
          if (v && move.at > v.at)
            Object.assign(v, { u: move.u, v: move.v, at: move.at });
        };

        /** Applies a pose unless we already know a newer one. */
        const placePose = (uid: string, pose: Pose) => {
          const known = poses.current.get(uid);
          if (known && pose.at <= known.at) return;
          poses.current.set(uid, pose);
          if (!known || known.room !== pose.room || known.stance !== pose.stance) setPoseVersion((n) => n + 1);
        };

        /**
         * A member starts at the place they last left, if they have one, sitting or standing as they were.
         * The pose in their info is as it was when they joined, so a later one that we know of stays.
         */
        const add = (uid: string, info?: MemberInfo) => {
          if (!visitors.current.has(uid))
            visitors.current.set(uid, {
              uid,
              name: "",
              ...spawnFor(uid),
              at: 0,
            });
          if (info) applyProfile(uid, info);
          if (
            info?.u !== undefined &&
            info.v !== undefined &&
            info.at !== undefined
          )
            place(uid, { u: info.u, v: info.v, at: info.at });
          const pose = info?.pose;
          if (uid !== user.uid && isPose(pose)) placePose(uid, pose);
        };
        const fetchPoses = async (others: string[]) => {
          if (!others.length) return;
          try {
            const res = await fetch(`/api/courtyard/pose?ids=${others.join(",")}`, {
              headers: { Authorization: `Bearer ${await idToken()}` },
            });
            if (res.ok)
              for (const [uid, pose] of Object.entries<Pose>(await res.json()))
                if (visitors.current.has(uid)) placePose(uid, pose);
          } catch {
            // Everyone is shown seated, until they next sit or stand.
          }
        };
        /** The member list's names and genders date from when each one joined: ask for those of now. */
        const fetchProfiles = async (ids: string[]) => {
          try {
            const res = await fetch(`/api/courtyard/profile?ids=${ids.join(",")}`, {
              headers: { Authorization: `Bearer ${await idToken()}` },
            });
            if (res.ok)
              for (const [uid, profile] of Object.entries<Profile>(await res.json())) applyProfile(uid, profile);
          } catch {
            // Everyone keeps the look they joined with, until they next change it.
          }
        };
        const channel = client.subscribe(COURTYARD_CHANNEL) as PresenceChannel;
        channel.bind("pusher:subscription_error", fail);
        // Fires again after a reconnection, with a fresh member list.
        channel.bind("pusher:subscription_succeeded", async (list: Members) => {
          const ids = Object.keys(list.members);
          for (const uid of visitors.current.keys())
            if (!ids.includes(uid)) visitors.current.delete(uid);
          ids.forEach((uid) => add(uid, list.members[uid]));
          everJoined = true;
          meRef.current = user.uid;
          setMe(user.uid);
          const mineNow = visitors.current.get(user.uid);
          if (mineNow) applyProfile(user.uid, mineNow);
          sync(channel);
          setStatus("joined");
          rememberJoined();
          // Everyone's pose, and ours: what is saved on the server may be left over from an earlier visit.
          let pruned = false;
          for (const uid of poses.current.keys())
            if (!ids.includes(uid)) {
              poses.current.delete(uid);
              pruned = true;
            }
          if (pruned) setPoseVersion((n) => n + 1);
          // Our own pose is picked up from where it was saved, once, unless we have already chosen one on this
          // page: a page load (switching language, reloading) must not sit down someone who was standing. The
          // room stays the one this page says we are in; its `at` is kept above the saved one, so that the
          // others, who go by it, take our next message as newer.
          // The copy kept in this browser counts too, and wins when it is newer than the server's.
          const serverPose: unknown = (list.members[user.uid] as MemberInfo | undefined)?.pose;
          const localPose = rememberedPose(user.uid);
          const savedPose = localPose && !(isPose(serverPose) && serverPose.at >= localPose.at) ? localPose : serverPose;
          if (!restored.current) {
            restored.current = true;
            if (!chose.current && isPose(savedPose)) {
              const { stance: was, nx, z, at } = savedPose;
              myPose.current = { ...myPose.current, stance: was, nx, z, at: Math.max(myPose.current.at, at) };
              setStance(was);
            }
          }
          // With nothing saved, the first time we take a place on the floor that follows from our uid; later joins keep our place.
          const startAt = myPose.current.nx === 0 && myPose.current.z === 0 ? standSpot(user.uid) : {};
          myPose.current = { ...myPose.current, ...startAt, at: Math.max(Date.now(), myPose.current.at + 1) };
          poses.current.set(user.uid, myPose.current);
          rememberPose(user.uid, myPose.current);
          unsentPose.current = myPose.current;
          setPoseVersion((n) => n + 1);
          flushPose();
          fetchPoses(ids.filter((uid) => uid !== user.uid));
          fetchProfiles(ids);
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
          (m: { id: string; info?: MemberInfo }) => {
            add(m.id, m.info);
            sync(channel);
          },
        );
        channel.bind("pusher:member_removed", (m: { id: string }) => {
          visitors.current.delete(m.id);
          if (poses.current.delete(m.id)) setPoseVersion((n) => n + 1);
          sync(channel);
        });
        channel.bind(PROFILE_EVENT, ({ uid, ...profile }: Profile & { uid: string }) => applyProfile(uid, profile));
        channel.bind(POSE_EVENT, ({ uid, ...pose }: Pose & { uid: string }) => {
          if (uid !== meRef.current) placePose(uid, pose);
        });
        channel.bind(MOVE_EVENT, ({ uid, ...move }: Move & { uid: string }) =>
          place(uid, move),
        );
      } catch {
        fail();
        return "error";
      }
      return "ok";
    },
    [leave, flushPose, applyProfile],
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
              members: ({ uid: string; pose?: Pose } & Partial<Profile> & Partial<Move>)[];
            };
            const ids = new Set(list.map((m) => m.uid));
            for (const uid of visitors.current.keys())
              if (!ids.has(uid)) visitors.current.delete(uid);
            for (const m of list) {
              let v = visitors.current.get(m.uid);
              if (!v) {
                v = {
                  uid: m.uid,
                  name: "",
                  ...spawnFor(m.uid),
                  at: 0,
                };
                visitors.current.set(m.uid, v);
              }
              applyProfile(m.uid, m);
              if (
                m.u !== undefined &&
                m.v !== undefined &&
                m.at !== undefined &&
                m.at > v.at
              )
                Object.assign(v, { u: m.u, v: m.v, at: m.at });
            }
            // Show them sitting and standing in the rooms as well, so that a guest sees the same halls.
            let changed = false;
            for (const uid of poses.current.keys()) {
              if (!ids.has(uid)) {
                poses.current.delete(uid);
                changed = true;
              }
            }
            for (const m of list) {
              if (!m.pose) continue;
              const known = poses.current.get(m.uid);
              if (known && m.pose.at <= known.at) continue;
              poses.current.set(m.uid, m.pose);
              if (!known || known.room !== m.pose.room || known.stance !== m.pose.stance) changed = true;
            }
            if (changed) setPoseVersion((n) => n + 1);
            // Only re-render when the people changed, not for every step they take.
            const people = list.map(({ uid }) => {
              const v = visitors.current.get(uid)!;
              return { uid, name: v.name, gender: v.gender };
            });
            setMembers((old) =>
              old.length === people.length &&
              old.every((o, i) => o.uid === people[i].uid && o.name === people[i].name && o.gender === people[i].gender)
                ? old
                : people,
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
  }, [status, applyProfile]);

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
          forgetPose();
          // Whoever comes next is someone else: how we stood, and what was saved for us, is not theirs.
          myPose.current = { room: myPose.current.room, stance: "sit", nx: 0, z: 0, at: 0 };
          chose.current = false;
          restored.current = false;
          setStance("sit");
          setStatus("idle");
        }
      }),
    [leave],
  );
  useEffect(() => leave, [leave]);
  useEffect(() => () => clearTimeout(leavingRoom.current), []);

  return (
    <CourtyardCtx.Provider
      value={{ status, me, members, visitors, needsGender, enter, myGender: members.find((m) => m.uid === me)?.gender, changeGender, chooseName, resetName, moveTo, poses, poseVersion, stance, stand, sit, walkTo, enterRoom }}
    >
      {children}
    </CourtyardCtx.Provider>
  );
}
