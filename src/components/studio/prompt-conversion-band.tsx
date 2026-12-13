import { Link } from "@tanstack/react-router";
import { ArrowRight, ExternalLink, MessageCircle, QrCode } from "lucide-react";
import { useLang, useT } from "@/lib/i18n";
import { whatsappUrl } from "@/data/contact";

/** Prompt sayfalarındaki yoğun Instagram trafiğini Likya Menü ve teklif kanallarına yönlendiren dönüşüm bandı. */
export function PromptConversionBand() {
  const t = useT();
  const { lang } = useLang();

  return (
    <div className="rounded-[1.75rem] border border-frost/12 bg-panel p-6 shadow-[0_14px_34px_-24px_rgba(21,20,15,0.28)] md:p-7">
      <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-ember">
        {t("İŞLETMENİZ İÇİN HAZIR ÇÖZÜMLER")}
      </p>
      <h2 className="mt-2 font-display text-xl font-bold leading-snug text-foreground md:text-2xl">
        {t("Bu araçları işletmeniz için kuralım.")}
      </h2>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
        {t(
          "Restoran ve kafeler için QR menü ve web sitesi (Likya Menü) ya da markanıza özel web, uygulama ve yapay zekâ çözümleri için hemen ulaşın.",
        )}
      </p>
      <div className="mt-5 flex flex-wrap gap-3">
        <a
          href="https://likya.studio"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-coral px-5 text-sm font-semibold text-frost transition duration-200 hover:-translate-y-px hover:bg-[#d95f4d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-frost"
        >
          <QrCode aria-hidden className="h-4 w-4" />
          {t("Likya Menü'yü İncele")}
          <ExternalLink aria-hidden className="h-3.5 w-3.5" />
        </a>
        <a
          href={whatsappUrl(lang)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#25D366] px-5 text-sm font-semibold text-[#0b1a12] transition duration-200 hover:-translate-y-px hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-frost"
        >
          <MessageCircle aria-hidden className="h-4 w-4" />
          {t("WhatsApp'tan Teklif Al")}
        </a>
        <Link
          to="/contact"
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-frost/20 px-5 text-sm font-semibold text-foreground transition duration-200 hover:-translate-y-px hover:bg-frost/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember"
        >
          {t("İletişim Formu")}
          <ArrowRight aria-hidden className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
