import { z } from "zod";

export const serviceStatusSchema = z.enum(["draft", "active"]);

export type ServiceStatus = z.output<typeof serviceStatusSchema>;
