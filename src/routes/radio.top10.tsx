import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/radio/top10")({
  beforeLoad: () => {
    throw redirect({ to: "/radio", statusCode: 301 });
  },
});
