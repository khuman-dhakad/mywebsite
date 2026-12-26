import { HotelProfile } from "@/types/database";

/**
 * Escapes RFC 2426 special characters and removes raw line breaks
 * to prevent malformed entries or injected vCard properties.
 */
function escapeVCardValue(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n|\r/g, " ")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,");
}

/**
 * Generates RFC-compliant vCard 3.0 text for the hotel property.
 */
export function generateVCard(profile: HotelProfile): string {
  const cleanPhone = profile.phone.replace(/[^\d+]/g, "");
  const cleanWhatsApp = profile.whatsapp_number.replace(/[^\d+]/g, "");
  const cleanEmail = profile.email ? profile.email.replace(/[\r\n]+/g, "").trim() : "";
  const safeName = escapeVCardValue(profile.name);
  const safeAddress = escapeVCardValue(profile.address);
  const safeCity = escapeVCardValue(profile.city);
  const safeState = escapeVCardValue(profile.state);
  const safePostal = escapeVCardValue(profile.postal_code || "");
  const safeCheckIn = escapeVCardValue(profile.check_in_time || "12:00 PM");
  const safeCheckOut = escapeVCardValue(profile.check_out_time || "11:00 AM");

  return [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `FN:${safeName}`,
    `ORG:${safeName}`,
    `TEL;TYPE=WORK,VOICE:${cleanPhone}`,
    `TEL;TYPE=CELL,VOICE:${cleanWhatsApp}`,
    cleanEmail ? `EMAIL;TYPE=INTERNET:${cleanEmail}` : "",
    `ADR;TYPE=WORK:;;${safeAddress};${safeCity};${safeState};${safePostal};India`,
    `NOTE:24/7 Front Desk: ${cleanPhone}. Check-in: ${safeCheckIn} | Check-out: ${safeCheckOut}`,
    "END:VCARD",
  ]
    .filter(Boolean)
    .join("\r\n");
}

/**
 * Triggers a browser download of the vCard (.vcf) file.
 * Native iOS and Android devices open the Contacts app directly.
 */
export function downloadVCard(profile: HotelProfile): void {
  const vcardText = generateVCard(profile);
  const blob = new Blob([vcardText], { type: "text/vcard;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const slug = profile.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const fileName = `${slug || "hotel"}-contact.vcf`;

  link.href = url;
  link.setAttribute("download", fileName);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
