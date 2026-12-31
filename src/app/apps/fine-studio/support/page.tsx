import { AppPage, appMetadata } from "@/components/apps/AppPage";
import { appLocale, type AppPageProps } from "@/constant/appLocale";
import { apps } from "@/constant/apps";
const app = apps.find((app) => app.slug === "fine-studio")!;
export const generateMetadata = ({ searchParams }: AppPageProps) =>
  appMetadata(app, true, appLocale(searchParams));
export default function Page({ searchParams }: AppPageProps) {
  return <AppPage app={app} locale={appLocale(searchParams)} supportOnly />;
}
