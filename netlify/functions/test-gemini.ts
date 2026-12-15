import handler from "../../api/test-gemini";
import { adapt } from "./_adapter";
export const handlerFn = adapt(handler);
export { handlerFn as handler };
