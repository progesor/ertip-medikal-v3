"use client";

import { useCallback, useState } from "react";
import { createPortal } from "react-dom";
import { Eye, EyeOff } from "lucide-react";
import { AdminThemeToggle } from "./AdminThemeToggle";

export function LoginTools({ english }: { english: boolean }) {
  const [input, setInput] = useState<HTMLInputElement | null>(null);
  const [shown, setShown] = useState(false);
  const locate = useCallback((el: HTMLDivElement | null) => {
    if (el)
      setInput(
        el
          .closest(".template-minimal__wrap")
          ?.querySelector<HTMLInputElement>(".login__form input[name=password]") || null,
      );
  }, []);
  const label = english
    ? shown
      ? "Hide password"
      : "Show password"
    : shown
      ? "Parolayı gizle"
      : "Parolayı göster";
  return (
    <div className="studio-login-tools" ref={locate}>
      <AdminThemeToggle />
      {input?.parentElement &&
        createPortal(
          <button
            type="button"
            aria-label={label}
            title={label}
            className="studio-eye"
            aria-pressed={shown}
            onClick={() => {
              input.setAttribute("type", shown ? "password" : "text");
              setShown(!shown);
            }}
          >
            {shown ? <EyeOff size={19} /> : <Eye size={19} />}
          </button>,
          input.parentElement,
        )}
    </div>
  );
}
