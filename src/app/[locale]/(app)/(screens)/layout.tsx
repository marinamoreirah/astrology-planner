import { PageMain } from "@/components/app/page-main";

/** The app's own screens (people, glossary, settings, a new person): one centered column. */
export default function ScreensLayout({ children }: LayoutProps<"/[locale]">) {
  return <PageMain>{children}</PageMain>;
}
