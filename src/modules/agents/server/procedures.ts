import {z} from "zod";
import { db } from "@/db";
import {eq, getTableColumns, sql} from "drizzle-orm"

import { agents } from "@/db/schema";
import { createTRPCRouter, baseProcedure, protectedProcedure } from "@/trpc/init";

import { agentsInsertSchema } from "../schemas";

export const agentsRouter = createTRPCRouter({
    getOne: protectedProcedure
    .input(z.object({id: z.string()}))
    .query(async ({input}) => {
        const [existingAgent] = await db
        .select({
            //TODO : Change to actual count
            meetingCount: sql<number>`5`,
            ...getTableColumns(agents),
    })
        .from(agents)
        .where(eq(agents.id, input.id))

        return existingAgent;
    }),
    //TOD: Change `getmany` to use `protectedProcedure`

    getMany: protectedProcedure.query(async () => {
        const data = await db
        .select()
        .from(agents);

        return data;
    }),
    create: protectedProcedure
    .input(agentsInsertSchema)
    .mutation(async({input,ctx})=> {
        const [createAgent] = await db
        .insert(agents)
        .values({
            ...input,
            userId: ctx.auth.user.id,
        })
        .returning();

    return createAgent;
    }),
});