import { CONTACT } from "@/constants/contact";
import type { Locale } from "@/constants/locales";
import type { LegalPageCopy, LegalPageSlug } from "@/types/marketing-page";

type LegalCopy = Record<LegalPageSlug, LegalPageCopy>;

const en: LegalCopy = {
  terms: {
    eyebrow: "Legal",
    title: "Terms of Service",
    description:
      "How visitors may use the Africa Startup Initiative Program (ASIP) website and its public intake forms.",
    lastUpdated: "Last updated: 29 November 2026",
    notice: "",
    sections: [
      {
        title: "1. Acceptance of terms",
        paragraphs: [
          "By accessing or using this website, you agree to these Terms of Service and to any additional guidelines we publish on the site. If you do not agree, do not use the site.",
          "We may update these terms from time to time. Continued use after changes are posted means you accept the revised terms. The “Last updated” date at the top of this page shows the current version.",
        ],
      },
      {
        title: "2. About ASIP",
        paragraphs: [
          "ASIP is a Telecel Group programme that helps African technology founders test ideas, work with customers and partners, and grow early-stage ventures. Content on this site describes the programme for visitors; it is not a binding offer of funding, admission, partnership, or any other commitment unless Telecel Group confirms that in writing.",
          "Programme capacity, eligibility and cohort timing can change. Whether the site shows Register Interest or Apply reflects the current application status; it does not guarantee that a cohort is open or that your submission will be selected.",
        ],
      },
      {
        title: "3. Accounts",
        paragraphs: [
          "Visitors do not need an account. Register Interest, Apply, investor forms and Contact are open to everyone without signing in. Only staff designated by Telecel Group have accounts; they sign in to manage programme content and the website.",
          "Staff must keep their credentials secure and not share their account. There is no self-serve password reset on this site; staff who cannot sign in should contact the ASIP team using the details in section 8.",
          "We may refuse, suspend, or remove access where we reasonably believe these terms have been breached, or where security or programme rules require it.",
        ],
      },
      {
        title: "4. Register Interest and Apply",
        paragraphs: [
          "Register Interest and Apply do not require an account. Only one of them is available at a time, depending on whether applications are open:",
          "When applications are closed, Register Interest is available and the Apply page takes you to Register Interest.",
          "When applications are open, Apply is available and the Register Interest page takes you to Apply.",
          "Register Interest records a short founder and venture profile for updates when the next chapter opens. Apply is the official programme application and asks for more detail on your product, traction and programme fit. Submitting either form does not create a contractual right to join ASIP, receive investment, or obtain any other benefit.",
          "Registering interest is not an application and does not become one when applications open. Submitting again with the same email and company (or organisation) updates your existing entry instead of creating a duplicate.",
          "You must tick the consent box before submitting. Opting in to programme updates is optional and separate. We rate limit submissions and use automated spam checks; abusive or automated bulk submissions may be blocked.",
        ],
      },
      {
        title: "5. Contact and newsletter",
        paragraphs: [
          "The Contact form lets you send founder, investor or partner, media, or general enquiries without creating an application. Messages are stored securely for the ASIP team to review. The site does not currently send an automatic confirmation email.",
          "Email updates sign-up is not offered at the moment. It will only open once privacy wording, handling and ownership are confirmed, and these terms will be updated at that point.",
        ],
      },
      {
        title: "6. Acceptable use and intellectual property",
        paragraphs: [
          "You agree not to misuse the site, including unauthorised access, disrupting services, scraping content at scale without permission, or submitting unlawful, harmful, or misleading material.",
          "Programme materials, branding, founder stories, insights, and other site content remain the property of Telecel Group, its licensors, or named third parties, and may not be reused commercially without prior written consent.",
        ],
      },
      {
        title: "7. Disclaimers and limitation of liability",
        paragraphs: [
          "The site and programme information are provided on an “as is” basis. We do not guarantee uninterrupted availability, error-free content, or any particular outcome for applicants, registrants, or partners.",
          "To the fullest extent permitted by law, Telecel Group and its affiliates are not liable for indirect, incidental, or consequential losses arising from use of the site. Nothing in these terms excludes liability that cannot be limited under applicable law.",
        ],
      },
      {
        title: "8. Contact",
        paragraphs: [
          `Questions about these terms can be sent through the Contact page or to ${CONTACT.email}. Formal notices: ${CONTACT.addressLines.join(" ")}; phone ${CONTACT.phone}.`,
        ],
      },
    ],
  },
  privacy: {
    eyebrow: "Legal",
    title: "Privacy Policy",
    description:
      "How ASIP collects, uses, stores, and protects personal information on this website and related programme services.",
    lastUpdated: "Last updated: 29 November 2026",
    notice: "",
    sections: [
      {
        title: "1. Who we are",
        paragraphs: [
          "ASIP (Africa Startup Initiative Program) is operated as part of Telecel Group’s programmes. This policy covers the public website, the Register Interest, Apply and investor forms, and Contact. Visitors do not create accounts. Email updates sign-up is not offered at the moment.",
          `Controller contact for privacy requests: ${CONTACT.email}. Address: ${CONTACT.addressLines.join(" ")}. Phone: ${CONTACT.phone}.`,
        ],
      },
      {
        title: "2. Information we collect",
        paragraphs: [
          "Staff accounts only: name, email, and password for ASIP team members who sign in (passwords are handled by our authentication provider; we do not store them in plain text). There is no public signup.",
          "Register Interest (no account needed, when applications are closed): founder name and role, email, phone, country, optional LinkedIn and website, company name and country, sector, optional short note, required consent, and optional communications opt-in.",
          "Apply (no account needed, when applications are open): the same profile fields as Register Interest, plus problem and product description, traction and programme fit, with required consent and optional communications opt-in.",
          "Contact: enquiry type (founder, investor or partner, media, or general), name, email, phone, subject, and message. No separate consent checkbox is required on Contact beyond these terms and this policy.",
          "Investor forms (no account needed): name, email, optional phone and job title, organisation, optional LinkedIn, investor type and, when applications are open, investment focus such as stages, ticket size, sectors and geographies, with required consent and optional communications opt-in.",
          "Email updates: sign-up is not offered at the moment. If it opens, it will collect only your email address and your consent.",
          "Security and operations: your IP address is used only to rate limit form submissions over a one-hour window. It is stored as a one-way hash (never as the raw address) and dropped once the window passes. We also keep technical data needed to run the site, such as your language preference and, for staff, the signed-in session.",
        ],
      },
      {
        title: "3. How we use information",
        paragraphs: [
          "We use personal data to operate the site, secure staff accounts, review Register Interest, Apply and investor submissions, respond to Contact enquiries, improve and protect the service, and meet legal or security obligations. If you opt in to programme updates, we record that choice so we can contact you when updates are sent.",
          "Form submissions are stored securely and are available only to authorised ASIP staff. The site does not currently send automatic confirmation emails or pass submissions to other marketing systems. Authorised staff may export submissions for programme administration.",
          "We do not load third-party marketing or advertising analytics scripts on this site today. If that changes, we will update this policy and, where required, ask for consent.",
        ],
      },
      {
        title: "4. Cookies and preferences",
        id: "cookies",
        paragraphs: [
          "This site uses strictly necessary cookies and similar storage: one remembers your language choice (`en` / `fr`), your browser’s local storage remembers whether you chose the Founder or Investor view (for up to 90 days, on your device only), and session cookies keep ASIP staff signed in. We do not set advertising or third-party analytics cookies, so there is currently nothing optional to opt out of here.",
          "You can clear or block cookies in your browser. Blocking them means the site may not remember your language and you may not stay signed in. If we add non-essential cookies later, we will ask for consent first and describe controls on this page (this section is also linked from “Cookie preferences” in the footer).",
        ],
      },
      {
        title: "5. Sharing, processors, and retention",
        paragraphs: [
          "We use trusted service providers to host and run the website, including our database and authentication provider (Supabase) and application hosting, under appropriate agreements. We do not sell your personal data.",
          "Only authorised ASIP staff can view and manage submissions and contact messages. Visitors have no account and cannot see anyone’s submissions.",
          "We retain personal data only as long as needed for programme administration, security and legal requirements, then delete or anonymise it where practicable. You can ask us to review retention for your records using the contact details above.",
        ],
      },
      {
        title: "6. Your choices and rights",
        paragraphs: [
          "Depending on applicable law, you may have rights to access, correct, delete, or restrict processing of your personal data, or to object to certain uses. You can withdraw marketing or newsletter consent where you previously opted in.",
          `To exercise privacy rights, email ${CONTACT.email} or use the Contact page. We may need to verify your identity before acting on a request.`,
        ],
      },
      {
        title: "7. Children",
        paragraphs: [
          "ASIP is aimed at founders and professional contacts. The site is not directed at children, and we do not knowingly collect personal data from children.",
        ],
      },
      {
        title: "8. Changes to this policy",
        paragraphs: [
          "We may update this Privacy Policy when the website or the law changes. The “Last updated” date above will change when a new version is published. Material changes may also be highlighted on the site.",
        ],
      },
    ],
  },
};

const fr: LegalCopy = {
  terms: {
    eyebrow: "Mentions légales",
    title: "Conditions d’utilisation",
    description:
      "Comment les visiteurs peuvent utiliser le site du Programme africain d’initiative pour les startups (ASIP) et ses formulaires d’admission publics.",
    lastUpdated: "Dernière mise à jour : 29 novembre 2026",
    notice: "",
    sections: [
      {
        title: "1. Acceptation des conditions",
        paragraphs: [
          "En accédant à ce site ou en l’utilisant, vous acceptez les présentes Conditions d’utilisation ainsi que toute consigne supplémentaire publiée sur le site. Si vous n’êtes pas d’accord, n’utilisez pas le site.",
          "Nous pouvons mettre à jour ces conditions de temps à autre. La poursuite de l’utilisation après publication des modifications vaut acceptation des conditions révisées. La date de « Dernière mise à jour » en haut de cette page indique la version en vigueur.",
        ],
      },
      {
        title: "2. À propos d’ASIP",
        paragraphs: [
          "ASIP est un programme du Groupe Telecel qui aide les fondateurs technologiques africains à tester des idées, rencontrer clients et partenaires, et faire croître des entreprises en phase initiale. Le contenu du site décrit le programme pour les visiteurs ; ce n’est pas une offre engageante de financement, d’admission, de partenariat ou d’autre engagement, sauf confirmation écrite du Groupe Telecel.",
          "La capacité du programme, l’éligibilité et le calendrier des cohortes peuvent évoluer. Le fait que le site propose Manifester votre intérêt ou Postuler reflète l’état actuel des candidatures ; cela ne garantit ni l’ouverture d’une cohorte ni la sélection de votre dossier.",
        ],
      },
      {
        title: "3. Comptes",
        paragraphs: [
          "Les visiteurs n’ont pas besoin de compte. Manifester votre intérêt, Postuler, les formulaires investisseurs et Contact sont ouverts à tous sans connexion. Seule l’équipe désignée par le Groupe Telecel dispose de comptes pour gérer le contenu du programme et le site.",
          "L’équipe doit protéger ses identifiants et ne pas partager son compte. Il n’existe pas de réinitialisation de mot de passe en libre-service sur ce site ; un membre de l’équipe qui ne peut pas se connecter contacte l’équipe ASIP avec les coordonnées de la section 8.",
          "Nous pouvons refuser, suspendre ou retirer l’accès lorsque nous estimons raisonnablement que ces conditions ont été enfreintes, ou lorsque la sécurité ou les règles du programme l’exigent.",
        ],
      },
      {
        title: "4. Manifestation d’intérêt et candidature",
        paragraphs: [
          "Manifester votre intérêt et Postuler ne nécessitent pas de compte. Un seul des deux est disponible à la fois, selon que les candidatures sont ouvertes ou non :",
          "Lorsque les candidatures sont fermées, Manifester votre intérêt est disponible et la page Postuler vous y conduit.",
          "Lorsque les candidatures sont ouvertes, Postuler est disponible et la page Manifester votre intérêt vous y conduit.",
          "Manifester votre intérêt enregistre un court profil fondateur et entreprise pour les mises à jour à l’ouverture du prochain chapitre. Postuler est l’admission officielle et demande des détails supplémentaires sur le produit, la traction et l’adéquation au programme. L’envoi d’un formulaire ne crée aucun droit contractuel d’intégrer ASIP, de recevoir un investissement ou d’obtenir un autre avantage.",
          "Une manifestation d’intérêt n’est pas une candidature et n’en devient pas une à l’ouverture des candidatures. Un nouvel envoi avec le même e-mail et la même entreprise (ou organisation) met à jour votre inscription existante au lieu de créer un doublon.",
          "Vous devez cocher la case de consentement avant l’envoi. L’opt-in facultatif aux mises à jour du programme est distinct. Nous utilisons des limites de débit et des contrôles anti-spam automatiques pour réduire le spam ; les abus ou envois automatisés massifs peuvent être bloqués.",
        ],
      },
      {
        title: "5. Contact et newsletter",
        paragraphs: [
          "Le formulaire Contact permet d’envoyer des demandes fondateur, investisseur ou partenaire, presse ou générales sans créer de candidature. Les messages sont conservés de façon sécurisée pour examen par l’équipe ASIP. Le site n’envoie pas actuellement d’e-mail de confirmation automatique.",
          "L’inscription aux mises à jour par e-mail n’est pas proposée pour le moment. Elle ne sera ouverte qu’une fois la confidentialité, le traitement et la responsabilité confirmés, et ces conditions seront alors mises à jour.",
        ],
      },
      {
        title: "6. Utilisation acceptable et propriété intellectuelle",
        paragraphs: [
          "Vous vous engagez à ne pas faire un usage abusif du site, notamment accès non autorisé, perturbation des services, extraction massive de contenus sans permission, ou envoi de contenus illicites, nuisibles ou trompeurs.",
          "Les supports du programme, la marque, les récits de fondateurs, les insights et les autres contenus du site restent la propriété du Groupe Telecel, de ses concédants ou de tiers nommés, et ne peuvent être réutilisés à des fins commerciales sans accord écrit préalable.",
        ],
      },
      {
        title: "7. Avertissements et limitation de responsabilité",
        paragraphs: [
          "Le site et les informations du programme sont fournis « en l’état ». Nous ne garantissons ni une disponibilité ininterrompue, ni l’absence d’erreurs, ni un résultat particulier pour les candidats, inscrits ou partenaires.",
          "Dans toute la mesure permise par la loi, le Groupe Telecel et ses affiliés ne sont pas responsables des pertes indirectes, accessoires ou consécutives liées à l’utilisation du site. Rien dans ces conditions n’exclut une responsabilité qui ne peut être limitée au regard du droit applicable.",
        ],
      },
      {
        title: "8. Contact",
        paragraphs: [
          `Les questions relatives à ces conditions peuvent être envoyées via la page Contact ou à ${CONTACT.email}. Notifications formelles : ${CONTACT.addressLines.join(" ")} ; téléphone ${CONTACT.phone}.`,
        ],
      },
    ],
  },
  privacy: {
    eyebrow: "Mentions légales",
    title: "Politique de confidentialité",
    description:
      "Comment ASIP collecte, utilise, conserve et protège les données personnelles sur ce site et les services associés du programme.",
    lastUpdated: "Dernière mise à jour : 29 novembre 2026",
    notice: "",
    sections: [
      {
        title: "1. Qui nous sommes",
        paragraphs: [
          "ASIP (Programme africain d’initiative pour les startups) est opéré dans le cadre des programmes du Groupe Telecel. Cette politique couvre le site public, les formulaires Manifester votre intérêt, Postuler et investisseurs, et Contact. Les visiteurs ne créent pas de compte. L’inscription aux mises à jour par e-mail n’est pas proposée pour le moment.",
          `Contact du responsable pour les demandes de confidentialité : ${CONTACT.email}. Adresse : ${CONTACT.addressLines.join(" ")}. Téléphone : ${CONTACT.phone}.`,
        ],
      },
      {
        title: "2. Informations collectées",
        paragraphs: [
          "Comptes de l’équipe uniquement : nom, e-mail et mot de passe des membres de l’équipe ASIP qui se connectent (les mots de passe sont gérés par notre fournisseur d’authentification ; nous ne les stockons pas en clair). Il n’y a pas d’inscription publique.",
          "Manifester votre intérêt (sans compte, lorsque les candidatures sont fermées) : nom et rôle du fondateur, e-mail, téléphone, pays, LinkedIn et site web facultatifs, nom et pays de l’entreprise, secteur, note courte facultative, consentement obligatoire et opt-in communications facultatif.",
          "Postuler (sans compte, lorsque les candidatures sont ouvertes) : les mêmes champs de profil que Manifester votre intérêt, plus description du problème et du produit, traction et adéquation au programme, avec consentement obligatoire et opt-in communications facultatif.",
          "Contact : type de demande (fondateur, investisseur ou partenaire, presse ou générale), nom, e-mail, téléphone, objet et message. Aucune case de consentement séparée n’est exigée sur Contact au-delà des présentes conditions et de cette politique.",
          "Formulaires investisseurs (sans compte) : nom, e-mail, téléphone et fonction facultatifs, organisation, LinkedIn facultatif, type d’investisseur et, lorsque les candidatures sont ouvertes, axes d’investissement (stades, ticket, secteurs, zones), avec consentement obligatoire et opt-in communications facultatif.",
          "Mises à jour par e-mail : l’inscription n’est pas proposée pour le moment. Si elle ouvre, elle ne collectera que votre adresse e-mail et votre consentement.",
          "Sécurité et exploitation : votre adresse IP sert uniquement à limiter le nombre d’envois de formulaires sur une heure. Elle est conservée sous forme d’empreinte à sens unique (jamais l’adresse brute) et supprimée à l’issue de cette fenêtre. Nous conservons aussi les données techniques nécessaires au fonctionnement du site, comme votre préférence de langue et, pour l’équipe, la session connectée.",
        ],
      },
      {
        title: "3. Comment nous utilisons les informations",
        paragraphs: [
          "Nous utilisons les données personnelles pour faire fonctionner le site, sécuriser les comptes de l’équipe, examiner les manifestations d’intérêt, candidatures et demandes investisseurs, répondre aux demandes Contact, améliorer et protéger le service, et respecter nos obligations légales ou de sécurité. Si vous acceptez de recevoir les mises à jour du programme, nous enregistrons ce choix pour vous contacter lors de leur envoi.",
          "Les envois de formulaires sont conservés de façon sécurisée et accessibles uniquement à l’équipe ASIP autorisée. Le site n’envoie pas actuellement d’e-mails de confirmation automatiques et ne transmet pas les envois à d’autres outils marketing. L’équipe autorisée peut exporter les envois pour l’administration du programme.",
          "Nous ne chargeons aujourd’hui aucun script marketing ou d’analyse publicitaire tiers sur ce site. Si cela change, nous mettrons à jour cette politique et, le cas échéant, demanderons votre consentement.",
        ],
      },
      {
        title: "4. Cookies et préférences",
        id: "cookies",
        paragraphs: [
          "Ce site utilise des cookies et un stockage similaire strictement nécessaires : l’un mémorise votre choix de langue (`en` / `fr`), le stockage local de votre navigateur retient si vous avez choisi la vue Fondateur ou Investisseur (jusqu’à 90 jours, sur votre appareil uniquement), et des cookies de session maintiennent l’équipe ASIP connectée. Nous ne déposons aucun cookie publicitaire ni d’analyse tierce, il n’y a donc actuellement rien d’optionnel à refuser ici.",
          "Vous pouvez effacer ou bloquer les cookies dans votre navigateur. Les bloquer signifie que le site peut ne pas mémoriser votre langue et que vous pourriez ne pas rester connecté. Si nous ajoutons plus tard des cookies non essentiels, nous demanderons votre consentement au préalable et décrirons les contrôles sur cette page (cette section est aussi liée depuis « Préférences de cookies » dans le pied de page).",
        ],
      },
      {
        title: "5. Partage, sous-traitants et conservation",
        paragraphs: [
          "Nous utilisons des prestataires de confiance pour héberger et faire fonctionner le site, notamment notre base de données et notre fournisseur d’authentification (Supabase) ainsi que l’hébergement applicatif, dans le cadre d’accords appropriés. Nous ne vendons pas vos données personnelles.",
          "Seule l’équipe ASIP autorisée peut consulter et gérer les envois et messages de contact. Les visiteurs n’ont pas de compte et ne peuvent voir aucun envoi.",
          "Nous conservons les données personnelles uniquement aussi longtemps que nécessaire à l’administration du programme, à la sécurité et aux exigences légales, puis les supprimons ou anonymisons lorsque c’est possible. Vous pouvez nous demander d’examiner la conservation de vos dossiers avec les coordonnées ci-dessus.",
        ],
      },
      {
        title: "6. Vos choix et droits",
        paragraphs: [
          "Selon le droit applicable, vous pouvez disposer de droits d’accès, de rectification, de suppression ou de limitation du traitement de vos données, ou d’opposition à certains usages. Vous pouvez retirer un consentement marketing ou newsletter lorsque vous y avez précédemment souscrit.",
          `Pour exercer vos droits, écrivez à ${CONTACT.email} ou utilisez la page Contact. Nous pourrons devoir vérifier votre identité avant de traiter une demande.`,
        ],
      },
      {
        title: "7. Enfants",
        paragraphs: [
          "ASIP s’adresse aux fondateurs et contacts professionnels. Le site n’est pas destiné aux enfants, et nous ne collectons pas sciemment de données personnelles d’enfants.",
        ],
      },
      {
        title: "8. Modifications de cette politique",
        paragraphs: [
          "Nous pouvons mettre à jour cette Politique de confidentialité lorsque le site ou la loi évolue. La date de « Dernière mise à jour » ci-dessus changera lors de la publication d’une nouvelle version. Les changements importants pourront aussi être signalés sur le site.",
        ],
      },
    ],
  },
};

export function legalCopyFor(locale: Locale, slug: LegalPageSlug): LegalPageCopy {
  return (locale === "fr" ? fr : en)[slug];
}
