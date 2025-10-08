import type { ReactNode } from "react";
import { Breadcrumb, BreadcrumbList } from "@/components/ui/breadcrumb";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

const tabs = [
	{
		name: "Journal",
		value: "journal",
	},
];

interface HeaderProps {
	setActiveTab: React.Dispatch<React.SetStateAction<string>>;
	activeTab: string;
	monthPicker: ReactNode;
}

export function HeaderNav({
	activeTab,
	setActiveTab,
	monthPicker,
}: HeaderProps) {
	return (
		<div className="relative flex h-10 w-full items-center justify-between py-1">
			<div className="flex w-full items-center gap-2">
				<SidebarTrigger />
				<Breadcrumb className="flex w-full flex-row items-center">
					<BreadcrumbList className="">
						<Tabs
							value={activeTab}
							onValueChange={setActiveTab}
							className="hidden items-center md:flex"
						>
							<TabsList className="bg-background">
								{tabs.map((tab) => (
									<TabsTrigger
										key={tab.value}
										value={tab.value}
										className="data-[state=active]:bg-primary/20 data-[state=active]:text-primary data-[state=active]:shadow-none dark:data-[state=active]:border-transparent dark:data-[state=active]:bg-primary/20 dark:data-[state=active]:text-primary"
									>
										{tab.name}
									</TabsTrigger>
								))}
							</TabsList>
						</Tabs>
					</BreadcrumbList>
					<div className="-translate-x-1/2 absolute left-1/2 flex transform justify-center">
						{monthPicker}
					</div>
				</Breadcrumb>
			</div>
		</div>
	);
}
