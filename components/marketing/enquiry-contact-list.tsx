import type { EnquiryContact } from "@/constants/enquiry-routes";
import { cn } from "@/lib/utils";

/** Named contacts with mailto links; renders nothing for an empty list. */
export function EnquiryContactList({
  contacts,
  className,
  linkClassName,
}: {
  contacts: readonly EnquiryContact[];
  className?: string;
  linkClassName?: string;
}) {
  if (contacts.length === 0) return null;
  return (
    <ul className={cn("space-y-1", className)}>
      {contacts.map((contact) => (
        <li key={contact.email}>
          <span className="font-medium">{contact.name}</span>
          <span aria-hidden>{" · "}</span>
          <a
            href={`mailto:${contact.email}`}
            className={cn(
              "break-all underline-offset-4 hover:underline",
              linkClassName,
            )}
          >
            {contact.email}
          </a>
        </li>
      ))}
    </ul>
  );
}
