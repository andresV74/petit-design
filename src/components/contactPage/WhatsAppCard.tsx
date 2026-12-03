import { MessageCircle } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';
import { trackWhatsAppClick } from '@/hooks/useMetaPixel';
import { getWhatsAppUrl } from '@/lib/whatsapp';
import { Button } from '@/components/ui/button';

export function WhatsAppCard() {
  const { t, language } = useLanguage();

  const handleWhatsAppDirect = () => {
    trackWhatsAppClick('Contáctanos directo', { content_category: 'Contact Page' });
    window.open(getWhatsAppUrl({ source: 'Contáctanos', language }), '_blank');
  };

  return (
		<div className="p-6 bg-whatsapp/5 rounded-2xl border border-whatsapp/20">
			<div className="flex items-center gap-3 mb-3">
				<div className="p-2 rounded-full bg-whatsapp/20">
					<MessageCircle className="h-5 w-5 text-whatsapp" />
				</div>
				<h3 className="text-lg font-semibold">{t('whatsApp.title')}</h3>
			</div>
			<p className="text-sm text-muted-foreground mb-4">{t('whatsApp.description')}</p>
			<Button
				onClick={handleWhatsAppDirect}
				className="w-full gap-2 bg-whatsapp hover:bg-whatsapp-dark text-white h-11 rounded-md px-8"
			>
				<MessageCircle className="h-5 w-5" />
				{t('whatsApp.button')}
			</Button>
		</div>
  );
}
