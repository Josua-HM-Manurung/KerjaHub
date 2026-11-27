/** Shape returned by every form Server Action (used with React's useActionState). */
export type ActionState = {
  ok?: boolean;
  message?: string;
  fieldErrors?: Record<string, string[] | undefined>;
  /** Submitted values, so forms can be re-filled after a validation error. */
  values?: Record<string, string>;
};

export const initialActionState: ActionState = {};
