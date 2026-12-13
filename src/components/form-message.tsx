import type { FormState } from "@/features/form-state";

export function FormMessage({ state }: { state: FormState }) {
  return (
    <div aria-live="polite">
      {state.error && <p className="text-sm text-destructive">{state.error}</p>}
      {state.success && <p className="text-sm">{state.success}</p>}
    </div>
  );
}
