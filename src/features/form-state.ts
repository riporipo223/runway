/** Result of a form server action. Passwords are never echoed back. */
export type FormState = {
  error?: string;
  success?: string;
  fieldErrors?: Partial<Record<string, string[]>>;
  values?: Record<string, string>;
};

/** The submitted text fields, for re-rendering the form. */
export function formValues<Key extends string>(
  formData: FormData,
  keys: readonly Key[],
): Record<Key, string> {
  return Object.fromEntries(
    keys.map((key) => {
      const value = formData.get(key);
      return [key, typeof value === "string" ? value : ""];
    }),
  ) as Record<Key, string>;
}
