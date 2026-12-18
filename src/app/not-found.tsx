import Link from "next/link";
import { StateMessage } from "@/components/ui/StateMessage";

export default function NotFound() {
  return (
    <StateMessage
      title="Page not found"
      description="That building may have been removed, or the link is wrong."
      action={
        <Link href="/" className="font-semibold text-teal-800 underline">
          Back to all buildings
        </Link>
      }
    />
  );
}
