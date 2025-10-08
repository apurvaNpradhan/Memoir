import { Spinner } from "./ui/spinner";

export default function Loader() {
	return (
		<div className="flex h-dvh w-full items-center justify-center">
			<Spinner variant="bars" className="text-primary/80" />
		</div>
	);
}
