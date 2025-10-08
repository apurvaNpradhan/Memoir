import { createFileRoute } from "@tanstack/react-router";
import MainLayout from "@/components/layout/main-layout";

export const Route = createFileRoute("/(protected)/calendar/")({
	component: RouteComponent,
});

function RouteComponent() {
	return <MainLayout>Hello "/(protected)/calendar/"!</MainLayout>;
}
