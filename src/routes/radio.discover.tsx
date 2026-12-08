import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/radio/discover")({
  beforeLoad: () => {
    throw redirect({ to: "/radio", statusCode: 301 });
  },
});
