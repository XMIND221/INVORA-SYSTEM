import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/billetterie/$eventId")({
  component: () => <Outlet />,
});
