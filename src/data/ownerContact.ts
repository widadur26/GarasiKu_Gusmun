export const OWNER_WA_LOCAL = '08895096923';
export const OWNER_WA_DISPLAY = '+62 889-5096-923';
export const OWNER_WA_DIGITS = '628895096923';

export function buildOwnerWhatsAppUrl(message: string): string {
  const cleanMsg = message.trim() || 'Halo Gusmun Showroom Cilacap, saya ingin konsultasi unit.';
  return `https://wa.me/${OWNER_WA_DIGITS}?text=${encodeURIComponent(cleanMsg)}`;
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

export function isValidPhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, '');
  return digits.length >= 9 && digits.length <= 15;
}
