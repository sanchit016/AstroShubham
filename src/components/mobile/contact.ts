// Set NEXT_PUBLIC_WHATSAPP_NUMBER (digits with country code, e.g. 919876543210) to show
// the WhatsApp buttons. Without it they are hidden rather than pointing nowhere.
export const WHATSAPP_NUMBER = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "").replace(/\D/g, "");
export const CONTACT_EMAIL = "astroshubhamchhabra@gmail.com";

export function whatsappLink(message = "Hi, I have a question about a consultation.") {
  if (!WHATSAPP_NUMBER) return null;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
