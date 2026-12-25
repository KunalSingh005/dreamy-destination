import { MessageCircle } from 'lucide-react';
import { BRAND } from '../data/visaData';

export function WhatsAppButton() {
  const href = `https://wa.me/${BRAND.whatsappNumber}?text=${encodeURIComponent(
    'Hello Dreamy Destination! I would like to enquire about travel & visa services.'
  )}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Chat with ${BRAND.name} on WhatsApp`}
      title={`WhatsApp ${BRAND.phoneDisplay}`}
      className="group fixed bottom-5 right-5 z-30 inline-flex h-12 transform-gpu items-center justify-center gap-2 rounded-full border border-[#E5C158]/60 bg-[#0B192C] px-3.5 text-[#E5C158] shadow-[0_14px_34px_-10px_rgba(11,25,44,0.45)] transition-[transform,background-color,border-color] duration-200 hover:-translate-y-0.5 hover:border-[#E5C158] hover:bg-[#142B47] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B3C] focus-visible:ring-offset-2 sm:px-4"
    >
      <MessageCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
      <span className="hidden text-xs font-semibold tracking-tight text-white whitespace-nowrap sm:inline">
        WhatsApp Desk
      </span>
    </a>
  );
}

