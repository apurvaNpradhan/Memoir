export const getServerHeaders = async () => {
	if (import.meta.env.SSR) {
		const { getRequestHeaders } = await import("@tanstack/react-start/server");
		return getRequestHeaders();
	}
	return {};
};
