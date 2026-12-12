/**
 * Confirmed public enquiry contacts (client direction). Shown on the Contact
 * and Partners pages only; the site sends no email, so submissions still land
 * in the dashboard inboxes. Other routes keep using CONTACT (info@...).
 */
export type EnquiryContact = {
  name: string;
  email: string;
};

export const MEDIA_ENQUIRY_CONTACTS: readonly EnquiryContact[] = [
  { name: "Alix Bourg", email: "abourg@telecelglobal.com" },
];

export const INVESTOR_ENQUIRY_CONTACTS: readonly EnquiryContact[] = [
  { name: "Eleanor Azar", email: "eazar@telecelglobal.com" },
  { name: "Huda Ghanem", email: "Hghanem@telecelglobal.com" },
];
