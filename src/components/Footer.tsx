import { m } from "framer-motion";
import { magazine } from "../data/businesses";
import { whatsappUrl } from "../utils/links";
import { GlobeIcon, InstagramIcon, WhatsAppIcon } from "./Icons";
import { PWAInstallButton } from "./PWAInstallButton";

export function Footer() {
  return (
    <footer className="relative border-t border-white/50 bg-[linear-gradient(180deg,#b8e0fa_0%,#c8f0d4_55%,#fef0ad_100%)] pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-16">
        {/* Bloco CTA para criação de sites */}
        <div className="mb-12 rounded-[32px] border border-white/60 bg-[linear-gradient(135deg,rgba(255,255,255,0.88)_0%,rgba(226,249,233,0.86)_55%,rgba(255,248,205,0.88)_100%)] p-7 text-center shadow-[0_18px_45px_-28px_rgba(20,70,60,0.28)] sm:flex sm:items-center sm:justify-between sm:gap-8 sm:p-10 sm:text-left">
          <div className="max-w-xl">
            <p className="inline-flex items-center gap-1.5 font-label text-xs font-semibold tracking-[0.22em] text-terra-600 uppercase">
              <GlobeIcon className="size-3.5" />
              Presença digital
            </p>
            <h2 className="mt-2 font-display text-2xl font-medium tracking-tight text-ink sm:text-3xl">
              Quer criar um site para o{" "}
              <span className="text-terra italic">seu negócio?</span>
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft sm:text-base">
              Tenha uma página profissional, rápida e pronta para receber clientes direto no
              seu WhatsApp.
            </p>
          </div>

          <m.a
            href={whatsappUrl(magazine.websiteWhatsapp, magazine.websiteMessage)}
            target="_blank"
            rel="noopener noreferrer"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            transition={{ type: "spring", stiffness: 400, damping: 24 }}
            className="bg-terra mt-6 inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full px-7 text-sm font-semibold text-white shadow-[0_12px_30px_-10px_rgba(166,74,40,0.65)] sm:mt-0"
          >
            <WhatsAppIcon className="size-5" />
            <span>Quero criar meu site</span>
          </m.a>
        </div>

        {/* Rodapé principal */}
        <div className="flex flex-col items-center justify-between gap-8 sm:flex-row sm:items-center">
          <div className="flex flex-col items-center gap-3 text-center sm:flex-row sm:text-left">
            <img
              src="/logo.png"
              alt="Guiar Lazer e Negócios"
              className="size-13 rounded-full object-contain"
            />
            <div>
              <p className="font-display text-lg font-semibold tracking-tight text-ink">
                Guiar <span className="text-terra italic">Lazer e Negócios</span>
              </p>
              <p className="text-xs text-ink-soft">
                Descubra empresas, lazer e serviços próximo de você.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5 sm:justify-end">
            <a
              href={magazine.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/80 px-4 py-2 text-xs font-semibold text-ink transition-colors hover:border-terra-300 hover:text-terra-700"
            >
              <InstagramIcon className="size-4 text-terra-600" />
              <span>@{magazine.instagram}</span>
            </a>

            <a
              href={whatsappUrl(magazine.whatsapp, magazine.message)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/80 px-4 py-2 text-xs font-semibold text-ink transition-colors hover:border-terra-300 hover:text-terra-700"
            >
              <WhatsAppIcon className="size-4 text-terra-600" />
              <span>Anunciar {magazine.whatsappDisplay}</span>
            </a>

            <PWAInstallButton variant="footer" />
          </div>
        </div>

        <div className="mt-10 border-t border-sand-200/70 pt-6 text-center text-xs text-ink-soft">
          <p>© {new Date().getFullYear()} Guiar Lazer e Negócios. Todos os direitos reservados.</p>
        </div>
      </div>
    </footer>
  );
}
