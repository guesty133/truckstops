import { AlertCircle } from "lucide-react";

type StationVerificationNoticeProps = {
  status: string | null;
};

export default function StationVerificationNotice({
  status,
}: StationVerificationNoticeProps) {
  if (status !== "needs_verification") {
    return null;
  }

  return (
    <div className="flex gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4">
      <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />

      <div>
        <h2 className="text-sm font-semibold text-amber-900">
          Station details awaiting verification
        </h2>

        <p className="mt-1 text-sm leading-6 text-amber-800">
          Some information about this station has not yet been independently
          verified. We recommend contacting the station directly to confirm
          operating hours, facilities and available services before travelling.
        </p>
      </div>
    </div>
  );
}