import { createFileRoute, Link } from "@tanstack/react-router";
import { User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
export const Route = createFileRoute("/")({
	component: RouteComponent,
});

import { Badge } from "@/components/ui/badge";

function RouteComponent() {
	return (
		<div className="flex min-h-dvh w-full flex-col">
			<header className="flex flex-row items-center justify-between border-b p-2">
				<span className="font-bold text-xl">Memoir</span>
				<SignInComponent />
			</header>
			<div className="container mx-auto px-4 sm:px-6">
				<div className="flex flex-col items-center justify-center gap-6 py-12 text-center sm:gap-8 sm:py-20 lg:py-32">
					<div>
						<Badge className="rounded-full bg-amber-600/10 text-amber-500 shadow-none hover:bg-amber-600/10 dark:bg-amber-600/20">
							<div className="mr-2 h-1.5 w-1.5 rounded-full bg-amber-500" /> In
							Progress
						</Badge>
					</div>

					<div className="flex max-w-4xl flex-col gap-3 sm:gap-4">
						<h1 className="font-semibold text-2xl leading-tight tracking-tighter sm:text-4xl md:text-5xl lg:text-6xl">
							Memoir
						</h1>
						<p className="mx-auto max-w-xl text-muted-foreground text-sm leading-relaxed sm:max-w-2xl sm:text-base md:text-lg">
							A Bullet Journal for Your Life
						</p>
					</div>
				</div>
			</div>
		</div>
	);
}

function SignInComponent() {
	const { data: session, isPending } = authClient.useSession();
	return (
		<Button
			variant="outline"
			asChild
			size="lg"
			className={cn(
				"px-6 py-2.5 text-sm transition-colors sm:px-8 sm:py-3 sm:text-base",
				isPending && "cursor-not-allowed opacity-50",
			)}
			disabled={isPending}
		>
			<Link
				to={session ? "/dashboard" : "/sign-in"}
				className="flex items-center gap-2"
			>
				<User className="h-4 w-4" />
				<span>{session ? "Dashboard" : "Sign In"}</span>
			</Link>
		</Button>
	);
}
