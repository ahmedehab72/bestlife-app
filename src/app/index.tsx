import { Redirect } from "expo-router";

/** Temporary entry: opens the component gallery until Auth/Tabs exist (see docs/plan/02). */
export default function Index() {
  return <Redirect href="/dev/components" />;
}
