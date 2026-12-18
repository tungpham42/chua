"use client";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Icon from "./Icon";
import type { Dictionary } from "@/i18n/dictionaries";

/** Chromium's install prompt, held back until the visitor taps "Add to Home Screen". */
type InstallPrompt = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};
type Platform = "ios" | "android" | "other";

type ShareApi = {
  /** The Share button: opens the sheet where it has more than one thing to offer, otherwise shares or copies at once. */
  open: () => void;
  /** Whether this device has anything beyond copying the link. Decided after mount, to match the server HTML. */
  available: boolean;
};

const ShareContext = createContext<ShareApi | null>(null);

export function useShare(): ShareApi {
  const api = useContext(ShareContext);
  if (!api) throw new Error("useShare must be used inside <ShareProvider>");
  return api;
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Older browsers or non-secure pages: fall back to a temporary textarea.
    try {
      const el = document.createElement("textarea");
      el.value = text;
      el.setAttribute("readonly", "");
      el.style.position = "fixed";
      el.style.opacity = "0";
      document.body.appendChild(el);
      el.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(el);
      return ok;
    } catch {
      return false;
    }
  }
}

/**
 * Everything behind the Share buttons of the gate and the rooms: the native share sheet, copying the link, and
 * "Add to Home Screen" on phones. Lives in the temple layout so that the install prompt, which the browser
 * offers only once per page load, survives walking from room to room.
 */
export default function ShareProvider({
  t,
  children,
}: {
  t: Dictionary["share"];
  children: React.ReactNode;
}) {
  const sheet = useRef<HTMLDivElement>(null);
  const prompt = useRef<InstallPrompt | null>(null);
  const [hasPrompt, setHasPrompt] = useState(false);
  const [canShare, setCanShare] = useState(false);
  const [platform, setPlatform] = useState<Platform>("other");
  // Already opened from the home screen: nothing left to add.
  const [standalone, setStandalone] = useState(false);
  const [help, setHelp] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const ua = navigator.userAgent;
    // iPadOS reports itself as a Mac, with a touch screen.
    const ios =
      /iPad|iPhone|iPod/.test(ua) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    setPlatform(ios ? "ios" : /Android/i.test(ua) ? "android" : "other");
    setCanShare(typeof navigator.share === "function");

    const display = window.matchMedia("(display-mode: standalone)");
    const isStandalone = () =>
      display.matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    setStandalone(isStandalone());
    const onDisplay = () => setStandalone(isStandalone());
    display.addEventListener("change", onDisplay);

    const onPrompt = (e: Event) => {
      e.preventDefault();
      prompt.current = e as InstallPrompt;
      setHasPrompt(true);
    };
    const onInstalled = () => {
      prompt.current = null;
      setHasPrompt(false);
      setStandalone(true);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      display.removeEventListener("change", onDisplay);
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  useEffect(() => {
    if (!notice) return;
    const id = setTimeout(() => setNotice(""), 2500);
    return () => clearTimeout(id);
  }, [notice]);

  // Phones only. Chromium hands over a real prompt; iOS Safari has no API at all, so it gets the steps instead.
  const canInstall = !standalone && platform !== "other";

  const close = () => sheet.current?.hidePopover();

  async function shareLink() {
    try {
      await navigator.share({ title: document.title, url: window.location.href });
    } catch {
      // Dismissing the share sheet rejects with AbortError; nothing to do.
    }
  }

  async function copyLink() {
    if (await copyText(window.location.href)) setNotice(t.copied);
  }

  async function install() {
    const event = prompt.current;
    if (!event) {
      setHelp((open) => !open);
      return;
    }
    // The browser lets each prompt be used once, and it must be called straight from the tap.
    prompt.current = null;
    setHasPrompt(false);
    close();
    try {
      await event.prompt();
      await event.userChoice;
    } catch {
      // Nothing to do if the visitor walks away from the prompt.
    }
  }

  const api = useMemo<ShareApi>(
    () => ({
      available: canShare || canInstall,
      open() {
        if (canInstall) sheet.current?.showPopover();
        else if (canShare) void shareLink();
        else void copyLink();
      },
    }),
    // shareLink and copyLink only read the page address and `t.copied`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [canShare, canInstall, t.copied],
  );

  const steps = platform === "ios" ? t.iosSteps : t.androidSteps;

  return (
    <ShareContext value={api}>
      {children}
      <div
        ref={sheet}
        id="share-sheet"
        popover="auto"
        aria-label={t.title}
        className="share-sheet"
        onToggle={(e) => {
          if ((e.nativeEvent as ToggleEvent).newState === "closed")
            setHelp(false);
        }}
      >
        <h2 className="font-display">{t.title}</h2>
        <ul>
          {canShare && (
            <li>
              <button
                type="button"
                className="share-sheet__action"
                onClick={() => {
                  close();
                  void shareLink();
                }}
              >
                <Icon name="share" />
                <span>{t.link}</span>
              </button>
            </li>
          )}
          <li>
            <button
              type="button"
              className="share-sheet__action"
              onClick={() => {
                close();
                void copyLink();
              }}
            >
              <Icon name="copy" />
              <span>{t.copy}</span>
            </button>
          </li>
          {canInstall && (
            <li>
              <button
                type="button"
                className="share-sheet__action"
                aria-expanded={hasPrompt ? undefined : help}
                onClick={install}
              >
                <Icon name="install" />
                <span>{t.install}</span>
              </button>
            </li>
          )}
        </ul>
        {help && !hasPrompt && (
          <ol className="share-sheet__steps">
            {steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        )}
        <button type="button" className="share-sheet__close" onClick={close}>
          {t.close}
        </button>
      </div>
      <p role="status" className={`gate__notice ${notice ? "" : "sr-only"}`}>
        {notice}
      </p>
    </ShareContext>
  );
}
