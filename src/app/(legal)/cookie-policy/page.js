import LegalPage, { legalMetadata } from "@/components/legal/LegalPage";

export const metadata = legalMetadata("Cookie Policy", "/cookie-policy");

export default function Page() {
  return (
    <LegalPage
      title="Cookie Policy"
      sections={["What cookies are", "Cookies we use", "Managing cookies", "Changes to this policy", "Contact us"]}
    />
  );
}
