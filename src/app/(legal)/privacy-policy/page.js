import LegalPage, { legalMetadata } from "@/components/legal/LegalPage";

export const metadata = legalMetadata("Privacy Policy", "/privacy-policy");

export default function Page() {
  return (
    <LegalPage
      title="Privacy Policy"
      sections={["Who we are", "Information we collect", "How we use your information", "Sharing your information", "How long we keep it", "Your rights", "Contact us"]}
    />
  );
}
