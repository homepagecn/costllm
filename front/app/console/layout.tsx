import { ConsoleLayoutShell } from "@/components/console/console-layout-shell";
import { ConsoleProvider } from "@/components/console/console-provider";

export default function ConsoleLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ConsoleProvider>
      <ConsoleLayoutShell>{children}</ConsoleLayoutShell>
    </ConsoleProvider>
  );
}
