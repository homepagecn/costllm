"use client";

import { useEffect, useId, useRef } from "react";

declare global {
  interface Window {
    turnstile?: {
      render: (
        selector: string | HTMLElement,
        options: {
          sitekey: string;
          theme?: "light" | "dark" | "auto";
          callback?: (token: string) => void;
          "expired-callback"?: () => void;
          "error-callback"?: () => void;
        },
      ) => string;
      remove: (widgetId: string) => void;
      reset: (widgetId?: string) => void;
    };
  }
}

const SCRIPT_ID = "cloudflare-turnstile-script";

type TurnstileWidgetProps = {
  siteKey: string;
  onVerify: (token: string) => void;
  onExpire: () => void;
};

export function TurnstileWidget({
  siteKey,
  onVerify,
  onExpire,
}: TurnstileWidgetProps) {
  const widgetId = useRef<string | null>(null);
  const containerId = useId().replace(/:/g, "");

  useEffect(() => {
    let cancelled = false;

    function renderWidget() {
      if (cancelled || !window.turnstile || widgetId.current) {
        return;
      }

      const element = document.getElementById(containerId);
      if (!element) {
        return;
      }

      widgetId.current = window.turnstile.render(element, {
        sitekey: siteKey,
        theme: "auto",
        callback: onVerify,
        "expired-callback": onExpire,
        "error-callback": onExpire,
      });
    }

    const existingScript = document.getElementById(SCRIPT_ID);
    if (!existingScript) {
      const script = document.createElement("script");
      script.id = SCRIPT_ID;
      script.src =
        "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      script.defer = true;
      script.onload = renderWidget;
      document.head.appendChild(script);
    } else {
      renderWidget();
    }

    const fallbackTimer = window.setInterval(renderWidget, 250);

    return () => {
      cancelled = true;
      window.clearInterval(fallbackTimer);
      if (window.turnstile && widgetId.current) {
        window.turnstile.remove(widgetId.current);
      }
      widgetId.current = null;
    };
  }, [containerId, onExpire, onVerify, siteKey]);

  return <div id={containerId} className="min-h-16" />;
}
