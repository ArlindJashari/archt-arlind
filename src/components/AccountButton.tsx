import { Link } from "react-router-dom";
import { cn } from "@/design-system";
import { useAccount } from "@/lib/account";

/**
 * The header's account spot on a phone or tablet, at the right: "Sign in" in words while signed out, the member's
 * avatar (their photograph, else their initial) once signed in.
 */
const AccountButton = ({ className }: { className?: string }) => {
  const account = useAccount();
  if (!account) {
    return (
      <Link to="/sign-in" className={cn("flex h-11 shrink-0 items-center pl-3 text-small font-semibold underline-offset-4 hover:underline", className)}>
        Sign in
      </Link>
    );
  }
  return (
    <Link to="/sign-in" aria-label={`${account.name}, your account`} className={cn("flex h-11 shrink-0 items-center pl-3", className)}>
      {account.image ? (
        <img src={account.image} alt="" className="size-8 rounded-pill object-cover" />
      ) : (
        <span aria-hidden className="flex size-8 items-center justify-center rounded-pill bg-ink text-small font-semibold text-canvas">
          {account.name.trim().charAt(0).toUpperCase()}
        </span>
      )}
    </Link>
  );
};

export default AccountButton;
