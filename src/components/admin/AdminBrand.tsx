import type { ServerProps } from "payload";
import Link from "next/link";
import { ArrowUpRight, LockKeyhole } from "lucide-react";
import { StudioArtwork } from "./StudioArtwork";
import { LoginTools } from "./LoginTools";

export function AdminLogo() {
  return (
    <div className="ertip-admin-brand ertip-admin-brand--full">
      <span className="ertip-admin-brand__mark" aria-hidden="true">
        <span />
        <span />
      </span>
      <span className="ertip-admin-brand__copy">
        <strong>Ertıp Medikal</strong>
        <small>İçerik Yönetim Merkezi</small>
      </span>
    </div>
  );
}

export function AdminLoginHeading({ i18n }: ServerProps) {
  const english = i18n.language === "en";
  return (
    <>
      <aside className="studio-cover">
        <StudioArtwork prefix="signin" />
        <div className="studio-cover-title">
          <AdminIcon />
          <strong>Ertıp Medikal</strong>
          <span>{english ? "Content management" : "İçerik yönetim merkezi"}</span>
        </div>
        <a href={english ? "/en" : "/tr"} target="_blank" rel="noreferrer">
          ertip.com <ArrowUpRight size={16} />
        </a>
      </aside>
      <div className="studio-welcome">
        <span className="studio-access">
          <LockKeyhole size={24} />
        </span>
        <h1>{english ? "Welcome back" : "Hoş geldiniz"}</h1>
        <p>
          {english ? "Sign in to manage your website." : "Yönetim paneline erişmek için giriş yapın."}
        </p>
      </div>
      <LoginTools english={english} />
    </>
  );
}

export function AdminIcon() {
  return (
    <span className="ertip-admin-brand ertip-admin-brand--icon" aria-label="Ertıp Medikal">
      <span className="ertip-admin-brand__mark" aria-hidden="true">
        <span />
        <span />
      </span>
    </span>
  );
}

export function AdminNavHome() {
  return (
    <Link href="/admin" className="ertip-nav-home" aria-label="Yönetim ana sayfası">
      <AdminLogo />
    </Link>
  );
}
