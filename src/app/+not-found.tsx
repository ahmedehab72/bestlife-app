import { useRouter } from "expo-router";

import { ErrorState } from "@/components/ui";

export default function NotFound() {
  const router = useRouter();
  return (
    <ErrorState
      title="Page not found"
      description="This screen doesn't exist."
      actionLabel="Go home"
      onAction={() => router.replace("/")}
    />
  );
}
