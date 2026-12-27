import { m } from "framer-motion";
import type { ComponentType, SVGProps } from "react";
import type { Business } from "../data/businesses";
import { instagramUrl, mapsUrl, whatsappUrl } from "../utils/links";
import { InstagramIcon, MapPinIcon, WhatsAppIcon } from "./Icons";

interface Action {
  key: string;
  label: string;
  href: string;
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
}

interface Props {
  business: Business;
  /** Remove os links da ordem de tabulação (usado nas cópias do carrossel) */
  decorative?: boolean;
}

export function ContactActions({ business, decorative = false }: Props) {
  const actions: Action[] = [
    {
      key: "whatsapp",
      label: `Conversar com ${business.name} no WhatsApp`,
      href: whatsappUrl(
        business.whatsapp,
        `Olá, ${business.name}! Vi vocês no Guiar Lazer e Negócios.`,
      ),
      Icon: WhatsAppIcon,
    },
    {
      key: "instagram",
      label: `Abrir Instagram de ${business.name}`,
      href: instagramUrl(business.instagram),
      Icon: InstagramIcon,
    },
    {
      key: "maps",
      label: `Ver localização de ${business.name} no Google Maps`,
      href: mapsUrl(`${business.name}, ${business.address}`),
      Icon: MapPinIcon,
    },
  ];

  return (
    <div className="flex items-center gap-2">
      {actions.map(({ key, label, href, Icon }) => (
        <m.a
          key={key}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={label}
          title={label}
          tabIndex={decorative ? -1 : undefined}
          draggable={false}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          transition={{ type: "spring", stiffness: 420, damping: 24 }}
          className="grid size-11 place-items-center rounded-full border border-white/40 bg-white/25 text-white shadow-[0_4px_14px_rgba(60,25,10,0.25)] backdrop-blur-md transition-colors [-webkit-backdrop-filter:blur(12px)] hover:bg-white hover:text-terra-600"
        >
          <Icon className="size-5" />
        </m.a>
      ))}
    </div>
  );
}
