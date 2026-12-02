import LegalDocument from "@/components/legal-document";

export const metadata = {
  title: "Terms and Conditions | Preloved Books",
  description: "Read the terms for using the Preloved Books marketplace.",
};

const sections = [
  {
    title: "Using the marketplace",
    content: [
      "Preloved Books provides a place for people to list and discover pre-owned books. By using the website or creating an account, you agree to these terms. If you do not agree, do not use the marketplace.",
      "You must provide accurate account information, keep your password secure, and promptly tell us if you suspect someone else has accessed your account. You are responsible for activity carried out through your account.",
    ],
  },
  {
    title: "Listings and seller responsibilities",
    content: [
      "Sellers are responsible for having the right to offer each book and for making listings accurate, including the title, author, condition, price, description, and images. Disclose material damage or missing pages, and update or remove a listing when the book is no longer available.",
      "Do not list stolen, counterfeit, unlawfully reproduced, or otherwise unlawful material. Do not post misleading content, someone else’s personal information, or images you do not have permission to use. You keep ownership of your content and give us permission to store, resize, and display it only as needed to operate and promote its listing on the service.",
    ],
  },
  {
    title: "Buyer and seller transactions",
    content: [
      "Preloved Books is a listing and contact platform. Buyers and sellers arrange any sale directly with each other. We do not take payment, hold funds, arrange delivery, or act as a party to the sale, and we do not guarantee a book, seller, buyer, payment, collection, or delivery.",
      "Before agreeing to a purchase, buyers should confirm the book’s condition, price, payment method, and handover arrangements directly with the seller. Use care when sharing personal details or arranging an in-person meeting. Any mandatory rights provided by applicable law remain unaffected by these terms.",
    ],
  },
  {
    title: "Contact details and communication",
    content: [
      "A logged-in user may reveal a seller’s phone number using the contact option on a listing. Use contact information only to discuss the relevant listing. Do not harass, threaten, spam, impersonate, or misuse another person’s details. Calls or messages through WhatsApp, phone, or other third-party services are outside our control.",
    ],
  },
  {
    title: "Prohibited conduct and moderation",
    content: [
      "Do not break the law, attempt to access another account or our systems without permission, interfere with the website, submit malicious material, scrape or bulk-copy listings, or use the service to scam or harm others.",
      "We may review, hide, or remove listings and may restrict or suspend accounts that breach these terms, create a safety or security risk, or misuse the marketplace. Where appropriate, you may contact us to ask about a moderation decision.",
    ],
  },
  {
    title: "Availability and responsibility",
    content: [
      "We work to keep the website available and useful, but the service may change or be interrupted. To the extent allowed by applicable law, Preloved Books is provided without a guarantee that it will always be uninterrupted or error-free. Nothing in these terms removes a right or liability that cannot legally be excluded or limited.",
    ],
  },
  {
    title: "Changes, governing law, and contact",
    content: [
      "We may update these terms as the service changes. The latest version and update date will appear on this page. Continued use after an update means you accept the revised terms, to the extent permitted by applicable law.",
      "These terms are governed by the laws applicable in Pakistan, subject to any mandatory consumer protections and other rights that apply to you. For questions or concerns, email hello@bookhaven.pk.",
    ],
  },
];

export default function TermsPage() {
  return (
    <LegalDocument
      title="Terms and Conditions"
      intro="These terms explain the basic rules for using Preloved Books, posting book listings, and contacting other users."
      sections={sections}
    />
  );
}
