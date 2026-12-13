import { addMonths, monthOf, monthsBetween } from "@/domain/dates";

export const MAX_MONTHS = 60;
const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;

/**
 * Month range from the URL: either `from`/`to`, or the last `months` months.
 * Always ordered, never in the future and never longer than MAX_MONTHS.
 */
export function cashFlowRange(
  params: Record<string, string | string[] | undefined>,
  today: string,
) {
  const current = monthOf(today);
  const month = (value: unknown) =>
    typeof value === "string" && MONTH.test(value) ? value : null;

  const preset = [3, 6, 12].includes(Number(params.months))
    ? Number(params.months)
    : 6;
  let from = month(params.from);
  let to = month(params.to);
  const custom = from !== null || to !== null;

  to = to && to < current ? to : current;
  from ??= addMonths(to, 1 - preset);
  if (from > to) [from, to] = [to, from > current ? current : from];
  if (monthsBetween(from, to) >= MAX_MONTHS) {
    from = addMonths(to, 1 - MAX_MONTHS);
  }

  return { from, to, preset: custom ? null : preset };
}
