/**
 * The signed-in member, or null. There are no accounts yet (Membership takes an email and nothing more), so this is
 * always null; when sign-in exists, this is the one place to read it from, and the header's avatar follows.
 */
export interface Account {
  name: string;
  image?: string;
}

export const useAccount = (): Account | null => null;
