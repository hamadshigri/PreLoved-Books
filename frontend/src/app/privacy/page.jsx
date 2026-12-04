import LegalDocument from "@/components/legal-document";

export const metadata = {
  title: "Privacy Policy | Preloved Books",
  description: "Learn how Preloved Books collects, uses, and protects information.",
};

const sections = [
  {
    title: "Who we are and what this policy covers",
    content: [
      "Preloved Books is an online marketplace for people in Pakistan to list and discover pre-owned books. This policy explains how information is handled when you browse the website, create an account, publish a listing, or contact a seller.",
    ],
  },
  {
    title: "Information we collect",
    content: [
      "When you register, we collect your name, email address, password, and any phone number you choose to provide. Passwords are stored in hashed form. When you create a listing, we collect its book details, price, condition, description, category, and uploaded images. We also receive information you send when you contact us.",
      "If you save a book, we store a reference to that listing in your account so it appears in your Saved Books page. You can remove saved books from that page at any time.",
      "If you report a listing, we store the listing, your account, the selected reason, any details you provide, and the review status so an administrator can assess the report. Reports are private and are not displayed as public accusations.",
      "Our service may process basic technical information needed to deliver and protect the website, such as request and error data. We do not currently offer online payments, delivery tracking, or an internal messaging service.",
    ],
  },
  {
    title: "How we use information",
    content: [
      "We use information to create and manage accounts, display and manage book listings, maintain your saved books, let logged-in buyers request a seller’s phone number, respond to support requests, maintain website security, prevent misuse, and meet applicable legal obligations.",
      "We do not currently use account details to send marketing messages. If that changes, we will update this policy and provide any choices required by law.",
    ],
  },
  {
    title: "What other users can see",
    content: [
      "Book listings and the seller name shown with a listing are visible to website visitors. A seller’s phone number is not shown publicly by default; a logged-in user can request it using the contact button on a book page. Once shared, the buyer and seller communicate directly, and we cannot control how they use contact details outside the website.",
      "Please do not put private information in a public listing description or in an image unless you intend it to be visible to visitors.",
    ],
  },
  {
    title: "Service providers and external links",
    content: [
      "We use service providers to operate the website, store its database, host the application, and deliver uploaded images. For example, book images are uploaded to Cloudinary. These providers process information as needed to provide their services and under their own terms and privacy notices.",
      "A contact link may open WhatsApp or another third-party service. If you follow that link, the third party handles your activity under its own policies. We do not sell your personal information.",
    ],
  },
  {
    title: "Browser storage and cookies",
    content: [
      "The website currently stores your login token and basic account details in your browser’s session storage so you can stay signed in during that browser session. We do not currently use advertising or analytics cookies as part of the marketplace application. Hosting or linked third-party services may use their own technologies under their policies.",
    ],
  },
  {
    title: "Retention, security, and your requests",
    content: [
      "We keep account and listing information while it is needed to operate the service, handle disputes or misuse, and meet legal obligations. We use reasonable technical and organizational safeguards, but no online service can promise perfect security.",
      "To ask about, correct, or request deletion of your account information, email hello@prelovedbooks.pk from the address associated with your account. We may need to retain limited information where the law requires it or where it is needed to protect the service and its users.",
    ],
  },
  {
    title: "Children and changes to this policy",
    content: [
      "The marketplace is intended for people who can legally use the service. If you believe a child has provided personal information, contact us so we can review the request.",
      "We may update this policy as the website changes or legal requirements evolve. The latest version and its update date will appear on this page.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <LegalDocument
      title="Privacy Policy"
      intro="This page describes the information Preloved Books uses to run a simple book-listing marketplace and how you can contact us about it."
      sections={sections}
    />
  );
}
