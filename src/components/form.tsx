"use client";

import { useRouter } from "next/navigation";
import {
  Fragment,
  startTransition,
  useActionState,
  useState,
  type ComponentProps,
  type FormEvent,
  type ReactNode,
} from "react";
import { useFormStatus } from "react-dom";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import type { FormState } from "@/features/form-state";
import { cn } from "@/lib/utils";

/**
 * useActionState that keeps what the user typed. React otherwise clears the
 * form after every action, including failed ones.
 */
export function useServerForm(
  serverAction: (state: FormState, formData: FormData) => Promise<FormState>,
) {
  const [state, action, pending] = useActionState(serverAction, {});

  return {
    state,
    pending,
    formProps: {
      action,
      noValidate: true,
      onSubmit: (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        startTransition(() => action(formData));
      },
    },
  };
}

/** Next.js keeps visited pages alive; this gives a fresh form on each visit. */
export function FreshOnNavigation({ children }: { children: ReactNode }) {
  const { bfcacheId } = useRouter();
  return <Fragment key={bfcacheId}>{children}</Fragment>;
}

export const selectClassName =
  "h-9 w-full min-w-0 rounded-md border border-input bg-background px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:opacity-60 aria-invalid:border-destructive";

export function SelectField({
  name,
  label,
  errors,
  className,
  id = name,
  ...props
}: ComponentProps<"select"> & {
  name: string;
  label: string;
  errors?: string[];
}) {
  const errorId = `${id}-error`;

  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      <select
        id={id}
        name={name}
        className={cn(selectClassName, className)}
        aria-invalid={errors ? true : undefined}
        aria-describedby={errors ? errorId : undefined}
        {...props}
      />
      {errors && (
        <p id={errorId} className="text-sm text-destructive">
          {errors[0]}
        </p>
      )}
    </div>
  );
}

function PendingSubmit(props: ComponentProps<typeof Button>) {
  const { pending } = useFormStatus();
  return <Button type="submit" disabled={pending} {...props} />;
}

/** Destructive action that needs a second click. */
export function ConfirmAction({
  action,
  label,
  warning,
}: {
  action: () => Promise<void>;
  label: string;
  warning: string;
}) {
  const [confirming, setConfirming] = useState(false);

  if (!confirming) {
    return (
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="text-destructive"
        onClick={() => setConfirming(true)}
      >
        {label}
      </Button>
    );
  }

  return (
    <form action={action} className="flex flex-wrap items-center gap-2">
      <span className="text-sm text-muted-foreground">{warning}</span>
      <PendingSubmit variant="destructive" size="sm">
        Ya, {label.toLowerCase()}
      </PendingSubmit>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => setConfirming(false)}
      >
        Tidak
      </Button>
    </form>
  );
}
