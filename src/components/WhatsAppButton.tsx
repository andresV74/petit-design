import { MessageCircle } from 'lucide-react';
import { trackWhatsAppClick } from '@/hooks/useMetaPixel';
import { getWhatsAppUrl } from '@/lib/whatsapp';

export function WhatsAppButton() {
  const handleClick = () => {
    trackWhatsAppClick('Botón flotante');
  };

  return (
    <a
      href={getWhatsAppUrl({ source: document.title.split('|')[0]?.trim() || 'Petit Design' })}
      target="_blank"
      rel="noopener noreferrer"
      onClick={handleClick}
      className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-whatsapp text-white shadow-lg transition-transform hover:scale-110 hover:bg-whatsapp-dark hover:shadow-xl"
      aria-label="Contactar por WhatsApp"
    >
      <MessageCircle className="h-7 w-7 fill-white" />
    </a>
  );
}
