import LegalPage, { legalMetadata } from "@/components/legal/LegalPage";

export const metadata = legalMetadata("Terms and Conditions", "/terms-and-conditions");

export default function Page() {
  return (
    <LegalPage
      title="Terms and Conditions"
      sections={["About these terms", "Use of this website", "Property information", "Intellectual property", "Limitation of liability", "Governing law", "Contact us"]}
    />
  );
}
