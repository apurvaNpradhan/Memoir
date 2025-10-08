import type { schema } from "@memoir/api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
	addMonths,
	eachDayOfInterval,
	endOfMonth,
	format,
	isToday,
	startOfMonth,
	subMonths,
} from "date-fns";
import { useId, useState } from "react";
import { GoLink, GoTriangleLeft, GoTriangleRight } from "react-icons/go";
import { toast } from "sonner";
import Header from "@/components/layout/header/journal";
import MainLayout from "@/components/layout/main-layout";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { useTRPC } from "@/utils/trpc";

export const Route = createFileRoute("/(protected)/journal/")({
	component: RouteComponent,
});

const JournalTab = ({ currentDate }: { currentDate: Date }) => {
	const month = currentDate.getMonth() + 1; // 1-12
	const year = currentDate.getFullYear();
	const trpc = useTRPC();

	const { data, isLoading, error } = useQuery(
		trpc.entry.getEntriesByMonth.queryOptions({
			month,
			year,
		}),
	);

	const start = startOfMonth(new Date(year, month - 1));
	const end = endOfMonth(new Date(year, month - 1));
	const daysInMonth = eachDayOfInterval({ start, end });

	const noteMap = new Map();
	if (data) {
		data.forEach((note) => {
			const noteDate = format(new Date(note.entryDate ?? ""), "yyyy-MM-dd");
			noteMap.set(noteDate, note);
		});
	}
	const mutation = useMutation(trpc.entry.createEntry.mutationOptions());
	const queryClient = useQueryClient();
	const id = useId();
	const navigate = useNavigate();
	const createJournalNote = async (
		e: React.MouseEvent,
		note: schema.entry.EntryInsertSchema,
	) => {
		e.stopPropagation();
		const data = await mutation.mutateAsync({
			entryDate: format(note.entryDate, "yyyy-MM-dd"),
		});
		toast.success("Journal entry created successfully");
		queryClient.invalidateQueries({
			queryKey: trpc.entry.getEntriesByMonth.queryKey({
				year: new Date(note.entryDate).getFullYear(),
				month: new Date(note.entryDate).getMonth() + 1,
			}),
		});
		navigate({
			to: "/journal/$date",
			params: {
				date: data.entryDate,
			},
		});
	};
	if (isLoading) {
		return (
			<div className="mx-auto max-w-4xl p-4">
				<div className="space-y-2">
					{Array.from({ length: 5 }).map((_) => {
						const uniqueKey = `skeleton-item-${Math.random().toString(36).substr(2, 9)}`;
						return (
							<div key={uniqueKey} className="animate-pulse">
								<div className="flex items-center justify-between rounded-lg bg-muted/50 p-1">
									<div className="flex items-center gap-3">
										<div className="h-4 w-6 rounded bg-muted-foreground/20" />
										<div className="h-4 w-4 rounded bg-muted-foreground/20" />
										<div className="h-4 w-24 rounded bg-muted-foreground/20" />
									</div>
									<div className="h-8 w-16 rounded bg-muted-foreground/20" />
								</div>
							</div>
						);
					})}
				</div>
			</div>
		);
	}
	if (error) {
		return (
			<div className="mx-auto max-w-4xl p-4">
				<div className="rounded-lg bg-destructive/10 p-1 text-destructive text-sm">
					Error loading journal entries: {error.message}
				</div>
			</div>
		);
	}

	return (
		<div className="mx-auto max-w-4xl p-4">
			<div className="space-y-1">
				{daysInMonth.map((day) => {
					const dateStr = format(day, "yyyy-MM-dd");
					const note = noteMap.get(dateStr);
					const isCurrentDay = isToday(day);

					return (
						<div
							key={dateStr}
							className={cn(
								"group flex items-center justify-between rounded-lg p-1 transition-all duration-200 hover:bg-muted/50",
								note ? " " : "bg-muted/ hover:bg-muted/40",
								isCurrentDay && "bg-primary/5",
							)}
						>
							<div className="flex min-w-0 flex-1 items-center gap-3">
								<div
									className={cn(
										"w-6 flex-shrink-0 text-right text-sm tabular-nums",
										note ? "text-foreground" : "text-muted-foreground",
										isCurrentDay && "text-primary",
									)}
								>
									{format(day, "dd")}
								</div>

								<div
									className={cn(
										"w-4 flex-shrink-0 text-center font-medium text-xs uppercase",
										note ? "text-muted-foreground" : "text-muted-foreground/60",
										isCurrentDay && "text-primary/80",
									)}
								>
									{format(day, "E").charAt(0)}
								</div>

								<div
									className={cn(
										"flex flex-1 flex-col gap-1 truncate text-sm",
										note
											? "font-medium text-foreground"
											: "text-muted-foreground/40 text-xs italic",
									)}
								>
									<span className="text-sm">
										{note ? (note.title ? note.title : "Untitled") : "No entry"}
									</span>
									<span className="truncate text-muted-foreground/60 text-xs">
										{/* {note?.content?.[0].content[0]?.text} */}
										{note?.content?.[0].children?.[0]?.text}
									</span>
								</div>
							</div>

							<div className="ml-4 flex-shrink-0">
								{note ? (
									<Button
										asChild
										variant="ghost"
										size="sm"
										className="h-8 px-3 text-xs opacity-60 transition-opacity hover:bg-primary/10 hover:text-primary group-hover:opacity-100"
									>
										<Link
											to={"/journal/$date"}
											params={{ date: note.entryDate }}
										>
											<span className="flex items-center gap-1">
												<GoLink className="h-4 w-4" />
												<span>Visit</span>
											</span>
										</Link>
									</Button>
								) : (
									<Button
										onClick={(e) =>
											createJournalNote(e, {
												entryDate: dateStr,
											})
										}
										variant="ghost"
										size="sm"
										className={cn(
											"h-8 px-3 text-xs transition-all duration-200",
											"opacity-40 group-hover:opacity-100",
											"hover:border-primary/20 hover:bg-primary/10 hover:text-primary",
											"border border-transparent hover:shadow-sm",
										)}
									>
										Create
									</Button>
								)}
							</div>
						</div>
					);
				})}
			</div>

			{daysInMonth.length === 0 && (
				<div className="py-8 text-center text-muted-foreground text-sm">
					No days found for this month
				</div>
			)}
		</div>
	);
};

const tabs = [
	{
		name: "Journal",
		value: "journal",
		component: (props: any) => <JournalTab {...props} />,
	},
];

function RouteComponent() {
	const [activeTab, setActiveTab] = useState("journal");
	const [currentDate, setCurrentDate] = useState(new Date());

	const handlePrevMonth = () => {
		setCurrentDate(subMonths(currentDate, 1));
	};

	const handleNextMonth = () => {
		setCurrentDate(addMonths(currentDate, 1));
	};

	return (
		<MainLayout
			header={
				<Header
					activeTab={activeTab}
					setActiveTab={setActiveTab}
					monthPicker={
						<div className="flex items-center rounded-lg px-2">
							<Button
								variant="ghost"
								size="sm"
								className="h-8 w-8 p-0 hover:bg-background/80"
								onClick={handlePrevMonth}
							>
								<GoTriangleLeft className="h-4 w-4" />
							</Button>
							<h1 className="min-w-[120px] px-3 text-center font-medium text-sm tabular-nums">
								{format(currentDate, "MMMM yyyy")}
							</h1>
							<Button
								variant="ghost"
								size="sm"
								className="h-8 w-8 p-0 hover:bg-background/80"
								onClick={handleNextMonth}
							>
								<GoTriangleRight className="h-4 w-4" />
							</Button>
						</div>
					}
				/>
			}
		>
			<div className="w-full">
				<Tabs
					value={activeTab}
					onValueChange={setActiveTab}
					className="w-full"
					defaultValue="journal"
				>
					{tabs.map((tab) => (
						<TabsContent key={tab.value} value={tab.value} className="mt-0">
							{tab.component({ currentDate })}
						</TabsContent>
					))}
				</Tabs>
			</div>
		</MainLayout>
	);
}
