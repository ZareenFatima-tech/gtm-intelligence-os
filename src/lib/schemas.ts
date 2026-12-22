import { z } from 'zod';
export const leadCreateSchema = z.object({
  name: z.string().min(2), email: z.string().email(), title: z.string().min(1),
  companyName: z.string().min(1), source: z.string().min(1).default('Manual'),
  consent: z.boolean().default(false),
});
export const icpSchema = z.object({
  industries: z.array(z.string()).default([]), sizes: z.array(z.string()).default([]),
  titles: z.array(z.string()).default([]), technologies: z.array(z.string()).default([]),
  fundingStages: z.array(z.string()).default([]),
});
export const replySchema = z.object({ leadId: z.string().min(1), body: z.string().min(1) });
export const outreachSchema = z.object({ leadId: z.string().min(1), channel: z.enum(['email','sms']).default('email') });
export type Icp = z.infer<typeof icpSchema>;
