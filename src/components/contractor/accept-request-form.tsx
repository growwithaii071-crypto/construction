"use client";

import { useFormStatus } from "react-dom";
import { CheckCircle2, Loader2 } from "lucide-react";
import { updateRequestStatusAction } from "@/actions/services/update-request";
import { ServiceRequestStatus } from "@/generated/prisma";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-blue-500 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-600 disabled:opacity-60"
    >
      {pending ? (
        <>
          <Loader2 className="h-3.5 w-3.5 animate-spin" /> Accepting…
        </>
      ) : (
        <>
          <CheckCircle2 className="h-3.5 w-3.5" /> Accept
        </>
      )}
    </button>
  );
}

export function AcceptRequestForm({
  requestId,
  defaultAmount,
}: {
  requestId: string;
  defaultAmount?: number | null;
}) {
  const action = updateRequestStatusAction.bind(
    null,
    requestId,
    ServiceRequestStatus.ACCEPTED
  );

  return (
    <form action={action} className="space-y-2">
      <input
        name="agreedAmount"
        type="number"
        min={1}
        step="0.01"
        defaultValue={defaultAmount ?? ""}
        placeholder="Agreed £"
        required
        className="h-9 w-full rounded-lg border border-slate-200 px-2 text-xs"
      />
      <SubmitButton />
    </form>
  );
}
