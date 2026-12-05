// WhatsApp contact number, digits with country code. NEXT_PUBLIC_WHATSAPP_NUMBER overrides it.
export const WHATSAPP_NUMBER = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "918500001748").replace(/\D/g, "");
export const CONTACT_EMAIL = "astroshubhamchhabra@gmail.com";

export function whatsappLink(message = "Hi, I have a question about a consultation.") {
  if (!WHATSAPP_NUMBER) return null;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

/** Where the mobile home page lives: "/progress" while in preview, "/" once it's live for phones. */
export const MOBILE_HOME = process.env.NEXT_PUBLIC_MOBILE_HOME_AT_ROOT === "1" ? "/" : "/progress";
