import {
	MdCalendarMonth,
	MdCalendarToday,
	MdDashboard,
	MdOutlineSearch,
	MdSettings,
} from "react-icons/md";
import {
	Sidebar,
	SidebarContent,
	SidebarFooter,
	SidebarHeader,
	SidebarRail,
} from "@/components/ui/sidebar";
import { useSettingsStore } from "../feature/settings/store";
import { NavMain } from "./nav-main";
import { NavSecondary } from "./nav-secondary";
import { NavUser } from "./nav-user";

interface Items {
	title: string;
	icon: any;
	url?: string;
	Action?: () => void;
	isActive?: boolean;
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
	const { openModal, isOpen } = useSettingsStore();

	const data = {
		navMain: [
			{ title: "Search", url: "#", icon: MdOutlineSearch },
			{
				title: "Dashboard",
				url: "/dashboard",
				icon: MdDashboard,
				isActive: true,
			},
			{ title: "Journal", url: "/journal", icon: MdCalendarToday },
			{ title: "Calendar", url: "/calendar", icon: MdCalendarMonth },
		],
		navSecondary: [],
	};
	const footerData = [
		{
			title: "Settings",
			isActive: isOpen,
			icon: MdSettings,
			Action: openModal,
		},
	];

	return (
		<Sidebar
			variant="sidebar"
			collapsible="icon"
			className="border-r-0"
			{...props}
		>
			<SidebarHeader>
				<NavUser />
				<NavMain items={data.navMain} />
			</SidebarHeader>
			<SidebarContent>
				<NavSecondary items={data.navSecondary} />
				<SidebarFooter>
					<NavMain items={footerData} />
				</SidebarFooter>
			</SidebarContent>
			<SidebarContent />
			<SidebarRail />
		</Sidebar>
	);
}
