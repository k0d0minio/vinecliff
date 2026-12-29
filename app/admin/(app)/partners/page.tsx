import { listPartners } from "@/lib/db/queries";
import { PageHeader, Card } from "../components/page-shell";
import { PartnerForm, RemovePartnerForm } from "./partner-forms";

export const dynamic = "force-dynamic";
export const metadata = { title: "Partners" };

export default async function PartnersPage() {
  const partners = await listPartners();

  return (
    <div className="space-y-6">
      <PageHeader title="Partners" description="Shown on the Around us page, by name." />

      <Card>
        <details>
          <summary className="cursor-pointer text-sm font-medium text-blue">Add partner</summary>
          <div className="mt-4">
            <PartnerForm />
          </div>
        </details>
      </Card>

      {partners.length === 0 ? (
        <p className="text-sm text-blue-900">No partners yet.</p>
      ) : (
        <Card>
          <ul className="divide-y divide-stone/30">
            {partners.map((partner) => (
              <li key={partner.id} className="py-3">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-blue-900">{partner.name}</p>
                    {partner.line ? (
                      <p className="break-words text-sm text-blue-900">{partner.line}</p>
                    ) : null}
                    <p className="break-all text-xs text-stone">{partner.link}</p>
                  </div>
                  <RemovePartnerForm id={partner.id} name={partner.name} />
                </div>
                <details className="mt-3">
                  <summary className="cursor-pointer text-sm font-medium text-blue">Edit</summary>
                  <div className="mt-4">
                    <PartnerForm partner={partner} />
                  </div>
                </details>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
