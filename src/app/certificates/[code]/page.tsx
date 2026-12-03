import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CertificateActions from "@/components/certificates/CertificateActions";
import CertificateCard from "@/components/certificates/CertificateCard";
import { ApiError, apiFetch } from "@/lib/api";
import { siteOrigin } from "@/lib/site";
import type { Certificate } from "@/lib/types";

export const metadata: Metadata = { title: "Certificate" };

export default async function CertificatePage({ params }: PageProps<"/certificates/[code]">) {
  const { code } = await params;
  let certificate: Certificate;
  try {
    certificate = await apiFetch<Certificate>(`/certificates/${encodeURIComponent(code)}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }
  const verifyUrl = `${await siteOrigin()}/verify/${certificate.code}`;

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-12 sm:px-6 print:p-0">
      <div className="text-center print:hidden">
        <h1 className="text-3xl font-semibold sm:text-4xl">Your certificate</h1>
        <p className="mt-2 text-muted-foreground">Private to you. Share the verify link only with people you choose.</p>
      </div>
      <CertificateCard certificate={certificate} verifyUrl={verifyUrl} />
      <CertificateActions verifyUrl={verifyUrl} />
    </div>
  );
}
