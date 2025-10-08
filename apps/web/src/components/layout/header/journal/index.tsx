import type { ReactNode } from "react";
import { HeaderNav } from "./header-nav";

interface HeaderProps {
	activeTab: string;
	setActiveTab: React.Dispatch<React.SetStateAction<string>>;
	monthPicker: ReactNode;
}

export default function Header({
	activeTab,
	setActiveTab,
	monthPicker,
}: HeaderProps) {
	return (
		<div className="flex w-full flex-col px-1.5">
			<HeaderNav
				activeTab={activeTab}
				setActiveTab={setActiveTab}
				monthPicker={monthPicker}
			/>
			{/* <HeaderOptions /> */}
		</div>
	);
}
