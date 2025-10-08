import { Link } from "@tanstack/react-router";
import type { IconType } from "react-icons/lib";
import { useIsRouteActive } from "@/utils/is-route-active";
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "../ui/sidebar";

export function NavMain({
	items,
}: {
	items: {
		title: string;
		url?: string;
		icon: IconType;
		isActive?: boolean;
		Action?: () => void;
	}[];
}) {
	const isActive = useIsRouteActive;
	return (
		<SidebarMenu>
			{items.map((item) => (
				<SidebarMenuItem key={item.title}>
					<SidebarMenuButton
						asChild
						isActive={item.url ? isActive(item.url) : item.isActive}
						onClick={item.Action}
					>
						{item.url ? (
							<Link to={item.url}>
								<item.icon className="text-muted-foreground" />
								<span>{item.title}</span>
							</Link>
						) : (
							<span className="hover:cursor-pointer">{item.title}</span>
						)}
					</SidebarMenuButton>
				</SidebarMenuItem>
			))}
		</SidebarMenu>
	);
}
