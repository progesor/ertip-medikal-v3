"use client";

import { storefrontText } from "@/lib/i18n/storefrontText";
import React, { useState } from "react";
import { useSearchParams } from "next/navigation";
import { contactCode, technicalDepartment } from "@/lib/catalog/inquiry";
import { CheckCircle2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSiteLocale, useUiDictionary } from "@/providers/SiteLocaleProvider";

type ContactResponse = {
  success?: boolean;
  message?: string;
};

type ContactFormProps = {
  idPrefix?: string;
  departments?: { label?: string | null }[];
  privacyHref?: string;
  privacyLabel?: string;
};

export function ContactForm({ idPrefix = "contact", departments, privacyHref, privacyLabel }: ContactFormProps) {
  const dictionary = useUiDictionary();
  const locale = useSiteLocale();
  const topics = [...new Set(departments?.flatMap(row => row.label?.trim() ? [row.label.trim()] : []))];
  const params = useSearchParams();
  const initialCode = contactCode(params.get("sku"));
  const department = params.get("topic") === "technical" ? technicalDepartment(topics) : 0;
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);

    const form = event.currentTarget;
    const formData = new FormData(form);
    const selectedDepartment = formData.get("department");
    const code = String(formData.get("productCode") || "").trim();
    const rawMessage = (code ? "SKU: " + code + "\n\n" : "") + formData.get("message");
    const finalMessage = selectedDepartment
      ? `[${dictionary.contact.departmentPrefix}: ${selectedDepartment}]\n\n${rawMessage}`
      : rawMessage;

    if (finalMessage.length > 5000) {
      setError(storefrontText(locale, "Lütfen mesajınızı kısaltın. Konu ve ürün kodu da karakter sınırına dahildir.", "Please shorten your message. The limit includes the subject and product code."));
      setIsSubmitting(false);
      return;
    }
    try {
      const response = await fetch("/api/public/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.get("name"),
          email: formData.get("email"),
          phone: formData.get("phone"),
          message: finalMessage,
          website: formData.get("website"),
        }),
      });
      const data = (await response.json()) as ContactResponse;

      if (response.ok && data.success) {
        setIsSuccess(true);
        form.reset();
      } else {
        setError(dictionary.contact.error);
      }
    } catch (submissionError) {
      console.error("Form submission error:", submissionError);
      setError(dictionary.contact.connectionError);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <div
        className="flex flex-col items-center justify-center rounded-2xl border border-success/25 bg-success/10 p-8 text-center"
        role="status"
        aria-live="polite"
      >
        <CheckCircle2 className="mb-4 h-16 w-16 text-success" />
        <h3 className="mb-2 text-2xl font-bold text-text-main">
          {dictionary.contact.successTitle}
        </h3>
        <p className="mb-6 text-text-muted">
          {dictionary.contact.successDescription}
        </p>
        <Button
          variant="outline"
          onClick={() => setIsSuccess(false)}
          className="border-border font-bold text-text-main"
        >
          {dictionary.contact.newMessage}
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="relative space-y-4 md:space-y-5">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-[10000px] top-auto h-px w-px overflow-hidden"
      >
        <label htmlFor={`${idPrefix}-website`}>Website</label>
        <input
          id={`${idPrefix}-website`}
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      {error && (
        <div
          className="rounded-xl border border-error/25 bg-error/10 p-4 text-sm font-semibold text-error"
          role="alert"
        >
          {error}
        </div>
      )}

      {topics.length > 0 && (
        <div className="space-y-2">
          <label htmlFor={`${idPrefix}-department`} className="text-sm font-bold text-text-main">
            {dictionary.contact.department}
          </label>
          <select
            key={topics[department]}
            id={`${idPrefix}-department`}
            name="department"
            defaultValue={topics[department]}
            className="w-full rounded-xl border border-border bg-background px-4 py-3 text-text-main outline-none transition-all focus:border-primary focus:ring-1 focus:ring-ring"
          >
            {topics.map(topic => <option key={topic} value={topic}>{topic}</option>)}
          </select>
        </div>
      )}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label
            htmlFor={`${idPrefix}-name`}
            className="text-sm font-bold text-text-main"
          >
            {dictionary.contact.name}
          </label>
          <input
            id={`${idPrefix}-name`}
            minLength={2}
            required
            name="name"
            type="text"
            maxLength={120}
            autoComplete="name"
            className="w-full rounded-xl border border-border bg-background px-4 py-3 text-text-main outline-none transition-all placeholder:text-text-muted/50 focus:border-primary focus:ring-1 focus:ring-ring"
            placeholder={dictionary.contact.namePlaceholder}
          />
        </div>
        <div className="space-y-2">
          <label
            htmlFor={`${idPrefix}-email`}
            className="text-sm font-bold text-text-main"
          >
            {dictionary.contact.email}
          </label>
          <input
            id={`${idPrefix}-email`}
            required
            name="email"
            type="email"
            maxLength={254}
            autoComplete="email"
            className="w-full rounded-xl border border-border bg-background px-4 py-3 text-text-main outline-none transition-all placeholder:text-text-muted/50 focus:border-primary focus:ring-1 focus:ring-ring"
            placeholder={dictionary.contact.emailPlaceholder}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label
            htmlFor={`${idPrefix}-phone`}
            className="text-sm font-bold text-text-main"
          >
            {dictionary.contact.phone}
          </label>
          <input
            id={`${idPrefix}-phone`}
            name="phone"
            type="tel"
            maxLength={50}
            autoComplete="tel"
            className="w-full rounded-xl border border-border bg-background px-4 py-3 text-text-main outline-none transition-all placeholder:text-text-muted/50 focus:border-primary focus:ring-1 focus:ring-ring"
            placeholder={dictionary.contact.phonePlaceholder}
          />
        </div>

        <div className="space-y-2">
          <label htmlFor={`${idPrefix}-product-code`} className="text-sm font-bold text-text-main">
            {storefrontText(locale, "Ürün kodu (isteğe bağlı)", "Product code (optional)")}
          </label>
          <input id={`${idPrefix}-product-code`} name="productCode" defaultValue={initialCode} maxLength={80} placeholder="CV-14"
            className="w-full rounded-xl border border-border bg-background px-4 py-3 text-text-main focus:ring-1 focus:ring-ring" />
        </div>
      </div>

      <div className="space-y-2">
        <label
          htmlFor={`${idPrefix}-message`}
          className="text-sm font-bold text-text-main"
        >
          {dictionary.contact.message}
        </label>
        <textarea
          id={`${idPrefix}-message`}
          required
          name="message"
          rows={3}
          minLength={5}
          maxLength={5_000}
          className="w-full resize-y rounded-xl border border-border bg-background px-4 py-3 text-text-main outline-none transition-all placeholder:text-text-muted/50 focus:border-primary focus:ring-1 focus:ring-ring"
          placeholder={dictionary.contact.messagePlaceholder}
        />
      </div>

      <Button
        type="submit"
        disabled={isSubmitting}
        className="group h-14 w-full rounded-xl text-lg font-bold"
      >
        {isSubmitting ? (
          dictionary.contact.submitting
        ) : (
          <>
            {dictionary.contact.submit}
            <Send className="ml-2 h-5 w-5 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" />
          </>
        )}
      </Button>

      {privacyHref && (
        <p className="text-center text-xs leading-relaxed text-text-muted">
          {dictionary.contact.privacyPrefix}{" "}
          <a
            href={privacyHref}
            className="font-semibold text-primary underline decoration-primary/30 underline-offset-4 transition-colors hover:decoration-primary"
          >
            {privacyLabel || dictionary.contact.privacyLink}
          </a>
          {dictionary.contact.privacySuffix}
        </p>
      )}
    </form>
  );
}
