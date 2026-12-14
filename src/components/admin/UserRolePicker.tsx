"use client";
import { useAuth, useDocumentInfo, useField } from "@payloadcms/ui";
import { Check, FilePenLine, LockKeyhole, Settings2, ShieldCheck } from "lucide-react";
import { useId } from "react";
import Link from "next/link";
import type { SelectFieldClientProps } from "payload";
import { isAdmin } from "@/access/roles";

const choices = [
  {
    key: "admin",
    icon: ShieldCheck,
    title: "Yönetici",
    description: "Tüm içerikleri, kullanıcıları ve sistem ayarlarını yönetir.",
  },
  {
    key: "editor",
    icon: FilePenLine,
    title: "İçerik Editörü",
    description: "Ortak editör rolüne verdiğiniz izinleri kullanır.",
  },
  {
    key: "custom",
    icon: Settings2,
    title: "Özel rol",
    description: "Oluşturduğunuz rollerden birini aşağıdan seçin.",
  },
];
export function UserRolePicker({ path, readOnly }: SelectFieldClientProps) {
  const { user } = useAuth();
  const { id } = useDocumentInfo();
  const { value, setValue, disabled, showError, errorMessage } = useField<string>({ path });
  const key = useId();
  const admin = isAdmin(user);
  const self = admin && String(user?.id) === String(id);
  if (!admin) return null;
  return (
    <section className="rp-assignment">
      <div className="rp-assignment-head">
        <h3>Yetki düzeyi</h3>
        <Link href="/admin/collections/roles" rel="noreferrer" target="_blank">
          Rolleri yönet ↗
        </Link>
      </div>
      <div role="radiogroup" aria-label="Yetki düzeyi" className="rp-choices">
        {choices.map(({ key: choice, icon: Icon, title, description }) => (
          <label key={choice} data-selected={choice === value}>
            <input
              name={key}
              type="radio"
              aria-label={title}
              disabled={self || readOnly || disabled}
              checked={choice === value}
              onChange={() => setValue(choice)}
            />
            <Icon size={23} aria-hidden />
            <strong>{title}</strong>
            <small>{description}</small>
            {value === choice && <Check size={19} aria-hidden />}
          </label>
        ))}
      </div>
      {self && (
        <p className="rp-note">
          <LockKeyhole size={16} />
          Kendi yönetici yetkinizi yalnızca başka bir yönetici değiştirebilir.
        </p>
      )}
      {showError && <p role="alert">{errorMessage}</p>}
    </section>
  );
}
