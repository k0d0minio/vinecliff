// Status chips shared across the admin. Server-safe (no hooks).
import { cn } from "@/lib/utils";
import type { Booking, Enquiry } from "@/lib/db/schema";

const chip =
  "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap";

const BOOKING_STYLES: Record<string, string> = {
  pending: "bg-white text-[#9a5a12] ring-1 ring-[#9a5a12]/40",
  approved: "bg-blue-50 text-blue",
  declined: "bg-blue-50 text-blue-900",
  cancelled: "bg-blue-50 text-blue-900 line-through decoration-stone/50",
  completed: "bg-blue-50 text-blue",
};

export function BookingStatusBadge({
  status,
  completed = false,
}: {
  status: Booking["status"];
  completed?: boolean;
}) {
  const key = completed && status === "approved" ? "completed" : status;
  return <span className={cn(chip, BOOKING_STYLES[key])}>{key}</span>;
}

const PAYMENT_LABELS: Record<Booking["paymentStatus"], string> = {
  unpaid: "unpaid",
  deposit_paid: "deposit paid",
  paid: "paid",
  refunded: "refunded",
};

const PAYMENT_STYLES: Record<Booking["paymentStatus"], string> = {
  unpaid: "bg-blue-50 text-blue-900",
  deposit_paid: "bg-white text-[#9a5a12] ring-1 ring-[#9a5a12]/40",
  paid: "bg-blue-50 text-blue",
  refunded: "bg-blue-50 text-blue",
};

export function PaymentStatusBadge({ status }: { status: Booking["paymentStatus"] }) {
  return <span className={cn(chip, PAYMENT_STYLES[status])}>{PAYMENT_LABELS[status]}</span>;
}

const ENQUIRY_STYLES: Record<Enquiry["status"], string> = {
  new: "bg-white text-[#9a5a12] ring-1 ring-[#9a5a12]/40",
  replied: "bg-blue-50 text-blue",
  converted: "bg-blue-50 text-blue",
  archived: "bg-blue-50 text-blue-900",
};

export function EnquiryStatusBadge({ status }: { status: Enquiry["status"] }) {
  return <span className={cn(chip, ENQUIRY_STYLES[status])}>{status}</span>;
}

/** Small alert chip, e.g. "cancellation requested". */
export function AlertBadge({ children }: { children: React.ReactNode }) {
  return <span className={cn(chip, "bg-white text-[#9a5a12] ring-1 ring-[#9a5a12]/40")}>{children}</span>;
}
