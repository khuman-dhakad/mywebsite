import { MessageCircle } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/utils";

interface FloatingWhatsAppProps {
  whatsappNumber: string;
  hotelName: string;
  prefillMessage?: string | null;
}

export function FloatingWhatsApp({ whatsappNumber, hotelName, prefillMessage }: FloatingWhatsAppProps) {
  const message =
    prefillMessage ||
    `Hello! I found ${hotelName} online and have a query about rooms and pricing.`;

  const whatsappUrl = buildWhatsAppUrl(whatsappNumber, message);

  return (
    <aside aria-label="WhatsApp quick chat" className="hidden md:block fixed md:bottom-6 right-5 z-40">
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Chat with ${hotelName} on WhatsApp`}
        className="group relative flex items-center gap-2.5 px-4 py-3 rounded-full bg-emerald-600 hover:bg-emerald-700 hover:-translate-y-0.5 active:scale-95 text-white shadow-xl hover:shadow-2xl transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-emerald-400 min-h-[48px] min-w-[48px]"
      >
        <span className="relative flex items-center justify-center">
          <MessageCircle className="w-6 h-6 fill-current motion-safe:animate-pulse group-hover:scale-110 transition-transform" aria-hidden="true" />
        </span>
        <span className="hidden sm:inline font-semibold text-sm tracking-wide">
          Chat on WhatsApp
        </span>
      </a>
    </aside>
  );
}
