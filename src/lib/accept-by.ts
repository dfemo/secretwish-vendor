import { timeAgo } from "@/shared/lib/format";

/** "Accept in 5h", or "Overdue: answer now" once the time is up. */
export const acceptByLabel = (acceptBy: string) => (new Date(acceptBy).getTime() < Date.now() ? "Overdue: answer now" : `Accept ${timeAgo(acceptBy)}`);
