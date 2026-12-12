"use client";

import React, { useId, useState } from "react";
import { AlertCircle, CheckCircle2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getNewsletterDictionary } from "@/lib/i18n/newsletterDictionary";
import { useSiteLocale } from "@/providers/SiteLocaleProvider";

type NewsletterResponse = {
  success?: boolean;
  message?: string;
};

export function NewsletterFormClient({ buttonText }: { buttonText?: string | null }) {
  const websiteId = useId();
  const locale = useSiteLocale();
  const dictionary = getNewsletterDictionary(locale);
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus("loading");
    setErrorMessage("");

    const form = event.currentTarget;
    const formData = new FormData(form);

    try {
      const response = await fetch("/api/public/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: formData.get("email"),
          website: formData.get("website"),
        }),
      });
      const data = (await response.json()) as NewsletterResponse;

      if (response.ok && data.success) {
        setStatus("success");
        form.reset();
        window.setTimeout(() => setStatus("idle"), 4_000);
      } else {
        setStatus("error");
        setErrorMessage(dictionary.error);
      }
    } catch {
      setStatus("error");
      setErrorMessage(dictionary.connectionError);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="relative flex w-full flex-wrap items-start gap-2"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-[10000px] top-auto h-px w-px overflow-hidden"
      >
        <label htmlFor={websiteId}>Website</label>
        <input
          id={websiteId}
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <div className="relative min-w-0 flex-[1_1_11rem]">
        <Input
          name="email"
          type="email"
          maxLength={254}
          aria-label={dictionary.emailPlaceholder}
          autoComplete="email"
          placeholder={dictionary.emailPlaceholder}
          required
          disabled={status === "loading" || status === "success"}
          className="h-12 w-full rounded-lg border-surface-inverse-foreground/40 bg-surface-inverse-foreground/10 px-3 text-base text-surface-inverse-foreground placeholder:text-surface-inverse-foreground/80 focus-visible:ring-surface-inverse-foreground"
        />
        {status === "error" && (
          <p role="alert" className="mt-2 flex items-center text-sm text-surface-inverse-foreground">
            <AlertCircle className="mr-1 h-3 w-3" /> {errorMessage}
          </p>
        )}
      </div>

      <Button
        type="submit"
        size="lg"
        disabled={status === "loading" || status === "success"}
        className="h-12 grow rounded-lg bg-background px-4 text-sm font-semibold text-foreground hover:bg-surface-muted sm:grow-0 sm:px-6"
      >
        {status === "loading" ? (
          dictionary.subscribing
        ) : status === "success" ? (
          <>
            <CheckCircle2 className="mr-2 h-5 w-5 text-success" />
            {dictionary.success}
          </>
        ) : (
          <>
            {buttonText || dictionary.defaultButton}
            <Send aria-hidden className="ml-1 hidden size-4 sm:block" />
          </>
        )}
      </Button>
    </form>
  );
}
