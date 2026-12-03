import type { Metadata } from "next";
import { ContractorRegisterForm } from "@/components/auth/contractor-register-form";

export const metadata: Metadata = {
  title: "Trader Sign Up — HomeCreww",
};

export default function ConstructionRegisterPage() {
  return <ContractorRegisterForm />;
}
