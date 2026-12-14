import Link from "next/link";
import { ArrowUpRight, ShieldCheck } from "lucide-react";

export function RoleGuide() {
  return (
    <section className="rp-guide">
      <div className="rp-badge">
        <ShieldCheck size={25} />
      </div>
      <div>
        <h3>Yönetici</h3>
        <p>
          Tam yetkili sistem rolü. Kullanıcılar, izinler, yedekler, teklif kayıtları, indirme günlükleri
          ve teknik yönetim araçları yalnızca yöneticilere açıktır.
        </p>
      </div>
      <Link href="/admin/collections/users">
        Kullanıcılara rol ata <ArrowUpRight size={16} />
      </Link>
    </section>
  );
}
