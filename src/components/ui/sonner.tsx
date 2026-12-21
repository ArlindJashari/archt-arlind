import { useTheme } from "next-themes";
import { Toaster as Sonner, toast } from "sonner";

type ToasterProps = React.ComponentProps<typeof Sonner>;

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme();

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      toastOptions={{
        classNames: {
          toast:
            "group toast font-sans text-small group-[.toaster]:rounded-control group-[.toaster]:bg-canvas group-[.toaster]:text-ink group-[.toaster]:border group-[.toaster]:border-ink/20 group-[.toaster]:shadow-float",
          description: "group-[.toast]:text-caption group-[.toast]:text-ink-soft",
          actionButton: "group-[.toast]:rounded-control group-[.toast]:bg-ink group-[.toast]:text-canvas group-[.toast]:font-semibold",
          cancelButton: "group-[.toast]:rounded-control group-[.toast]:bg-canvas-sunk group-[.toast]:text-ink",
        },
      }}
      {...props}
    />
  );
};

export { Toaster, toast };
