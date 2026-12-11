import { StorefrontConfigStudio } from "./_components/storefront-config-studio";
import { getStorefrontDraftAction } from "./actions";

export const dynamic = "force-dynamic";

export default async function AdminStorefrontPage() {
  const draft = await getStorefrontDraftAction();
  return <StorefrontConfigStudio initialConfig={draft.config} updatedAt={draft.updatedAt} />;
}
