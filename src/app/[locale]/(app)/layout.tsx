import { AppHeader } from "@/components/app/app-header";

/** Shell shared by every app screen: header and a centered column. */
export default function AppLayout({ children }: LayoutProps<"/[locale]">) {
  return (
    <>
      <AppHeader />
      <main className="mx-auto w-full max-w-5xl flex-1 space-y-10 px-4 py-10 sm:px-8">{children}</main>
    </>
  );
}
