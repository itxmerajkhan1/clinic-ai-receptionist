import handler from "../../api/ask-sarah";
import { adapt } from "./_adapter";
export const handlerFn = adapt(handler);
export { handlerFn as handler };
