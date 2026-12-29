import { listRegionalEvents } from "@/lib/db/queries";
import { formatDate } from "@/lib/booking/dates";
import { PageHeader, Card } from "../components/page-shell";
import { EventForm, RemoveEventForm } from "./event-forms";

export const dynamic = "force-dynamic";
export const metadata = { title: "Regional events" };

export default async function RegionalEventsPage() {
  const events = await listRegionalEvents();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Regional events"
        description="Shown on the Around us page until their end date has passed. Past ones stay here so you can remove them."
      />

      <Card>
        <details>
          <summary className="cursor-pointer text-sm font-medium text-blue">Add event</summary>
          <div className="mt-4">
            <EventForm />
          </div>
        </details>
      </Card>

      {events.length === 0 ? (
        <p className="text-sm text-blue-900">No events yet.</p>
      ) : (
        <Card>
          <ul className="divide-y divide-stone/30">
            {events.map((event) => (
              <li key={event.id} className="py-3">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-blue-900">{event.title}</p>
                    <p className="text-sm text-blue-900">
                      {formatDate(event.startDate)}
                      {event.endDate && event.endDate !== event.startDate
                        ? ` – ${formatDate(event.endDate)}`
                        : ""}
                    </p>
                    {event.place ? (
                      <p className="break-words text-xs text-stone">{event.place}</p>
                    ) : null}
                  </div>
                  <RemoveEventForm id={event.id} title={event.title} />
                </div>
                <details className="mt-3">
                  <summary className="cursor-pointer text-sm font-medium text-blue">Edit</summary>
                  <div className="mt-4">
                    <EventForm event={event} />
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
