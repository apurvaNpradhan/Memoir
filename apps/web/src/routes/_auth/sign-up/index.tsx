import { createFileRoute, useNavigate } from "@tanstack/react-router";
import SignUpForm from "@/components/sign-up-form";

export const Route = createFileRoute("/_auth/sign-up/")({
	component: RouteComponent,
});

function RouteComponent() {
	const navigate = useNavigate();
	return (
		<SignUpForm
			onSwitchToSignIn={() => {
				navigate({
					to: "/sign-in",
				});
			}}
		/>
	);
}
