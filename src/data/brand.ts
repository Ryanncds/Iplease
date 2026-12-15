export const WHATSAPP_NUMBER = '5511950905981';
export const WHATSAPP_DUDA_URL = 'https://wa.me/message/ZSLTYSSVMOBRB1';
export const WHATSAPP_VIP_GROUP_URL = 'https://chat.whatsapp.com/Kmcf8VeQX83Fmn6NsLyNck?s=cl&p=i&mlu=4&ilr=4';
export const INSTAGRAM_HANDLE = '@ipleaseoficial';
export const INSTAGRAM_URL = 'https://www.instagram.com/ipleaseoficial/';
export const HERO_FALLBACK_IMAGE = '/catalog/iphone-18-pro-glacial.webp';

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
