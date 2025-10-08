// Used for querying
import * as user from "./auth";
import { entry } from "./entry";
export const schema = {
	...user,
	...entry,
} as const;
export type Schema = typeof schema;
export default schema;
