import { z } from "zod";
import JSONL from "jsonl-parse-stringify";
import { nanoid } from "nanoid";
import { TRPCError } from "@trpc/server";
import {
  and,
  count,
  desc,
  eq,
  getTableColumns,
  ilike,
  inArray,
  sql,
} from "drizzle-orm";

import { db } from "@/db";
import { agents, meetings, user } from "@/db/schema";
import {
  createTRPCRouter,
  premiumProcedure,
  protectedProcedure,
} from "@/trpc/init";
import {
  DEFAULT_PAGE,
  DEFAULT_PAGE_SIZE,
  MAX_PAGE_SIZE,
  MIN_PAGE_SIZE,
} from "@/constants";
import { generatedAvatarUri } from "@/lib/avatar";
import { streamVideo } from "@/lib/stream-video";
import { streamChat } from "@/lib/stream-chat";
import { MeetingStatus, StreamTranscriptItem } from "../types";
import { meetingsInsertSchema, meetingsUpdateSchema } from "../schemas";

/* ======================================================================================
 * Helpers
 * ==================================================================================== */

/** Ensure a person (host/agent/guest) exists in Stream Video + Stream Chat. */
async function upsertIntoStream(opts: {
  id: string;
  name: string;
  role?: "admin" | "user" | "guest";
  image?: string | null | undefined;
}) {
  const { id, name, role = "user", image } = opts;

  const safeImage =
    image ??
    generatedAvatarUri({
      seed: name || "Unknown",
      variant: "initials",
    });

  // Video
  await streamVideo.upsertUsers([
    {
      id,
      name,
      role,
      image: safeImage,
    },
  ]);

  // Chat
  await streamChat.upsertUser({
    id,
    name,
    role,
    image: safeImage,
  });
}

/** Fetch JSONL transcript and decorate each row with a display `user`. */
async function fetchAndHydrateTranscriptWithSpeakers(transcriptUrl?: string) {
  type Hydrated = StreamTranscriptItem & {
    user: { name: string; image: string };
  };

  if (!transcriptUrl) return [] as Hydrated[];

  const raw = await fetch(transcriptUrl)
    .then((r) => r.text())
    .then((t) => JSONL.parse<StreamTranscriptItem>(t))
    .catch(() => [] as StreamTranscriptItem[]);

  if (!raw.length) return [] as Hydrated[];

  const speakerIds = [...new Set(raw.map((i) => i.speaker_id))];

  const userSpeakers = await db
    .select()
    .from(user)
    .where(inArray(user.id, speakerIds))
    .then((rows) =>
      rows.map((u) => ({
        id: u.id,
        name: u.name,
        image:
          u.image ??
          generatedAvatarUri({ seed: u.name, variant: "initials" }),
      })),
    );

  const agentSpeakers = await db
    .select()
    .from(agents)
    .where(inArray(agents.id, speakerIds))
    .then((rows) =>
      rows.map((a) => ({
        id: a.id,
        name: a.name,
        image: generatedAvatarUri({
          seed: a.name,
          variant: "botttsNeutral",
        }),
      })),
    );

  const indexed = new Map(
    [...userSpeakers, ...agentSpeakers].map((s) => [s.id, s]),
  );

  return raw.map<Hydrated>((item) => {
    const sp = indexed.get(item.speaker_id);
    if (!sp) {
      return {
        ...item,
        user: {
          name: "Unknown",
          image: generatedAvatarUri({ seed: "Unknown", variant: "initials" }),
        },
      };
    }
    return { ...item, user: { name: sp.name, image: sp.image } };
  });
}

/* ======================================================================================
 * Router
 * ==================================================================================== */

export const meetingsRouter = createTRPCRouter({
  /* ------------------------------ Tokens & Identity ------------------------------ */

  // Chat token for authenticated user (host)
  generateChatToken: protectedProcedure.mutation(async ({ ctx }) => {
    await upsertIntoStream({
      id: ctx.auth.user.id,
      name: ctx.auth.user.name,
      role: "admin",
      image: ctx.auth.user.image,
    });
    return streamChat.createToken(ctx.auth.user.id);
  }),

  // Video token for authenticated user (host)
  generateToken: protectedProcedure.mutation(async ({ ctx }) => {
    await upsertIntoStream({
      id: ctx.auth.user.id,
      name: ctx.auth.user.name,
      role: "admin",
      image: ctx.auth.user.image,
    });

    const now = Math.floor(Date.now() / 1000);
    return streamVideo.generateUserToken({
      user_id: ctx.auth.user.id,
      iat: now,
      exp: now + 3600, // 1h
    });
  }),

  // NEW: Generate tokens for a one-click guest (no DB write required)
  generateGuestTokens: protectedProcedure
    .input(
      z.object({
        displayName: z.string().min(1, "Name required"),
        image: z.string().url().optional(),
      }),
    )
    .mutation(async ({ input }) => {
      const guestId = `guest_${nanoid(10)}`;
      await upsertIntoStream({
        id: guestId,
        name: input.displayName,
        role: "guest",
        image: input.image,
      });

      const now = Math.floor(Date.now() / 1000);

      return {
        guestId,
        chatToken: streamChat.createToken(guestId),
        videoToken: streamVideo.generateUserToken({
          user_id: guestId,
          iat: now,
          exp: now + 3600,
        }),
      };
    }),

  /* --------------------------------- Transcript --------------------------------- */

  getTranscript: protectedProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input, ctx }) => {
      const [existingMeeting] = await db
        .select()
        .from(meetings)
        .where(and(eq(meetings.id, input.id), eq(meetings.userId, ctx.auth.user.id)));

      if (!existingMeeting) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Meeting not found" });
      }

      return await fetchAndHydrateTranscriptWithSpeakers(
        existingMeeting.transcriptUrl ?? undefined,
      );
    }),

  /* ------------------------------------ CRUD ------------------------------------ */

  remove: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const [removed] = await db
        .delete(meetings)
        .where(and(eq(meetings.id, input.id), eq(meetings.userId, ctx.auth.user.id)))
        .returning();

      if (!removed) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Meeting not found" });
      }
      return removed;
    }),

  update: protectedProcedure
    .input(meetingsUpdateSchema)
    .mutation(async ({ ctx, input }) => {
      const [updated] = await db
        .update(meetings)
        .set(input)
        .where(and(eq(meetings.id, input.id), eq(meetings.userId, ctx.auth.user.id)))
        .returning();

      if (!updated) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Meeting not found" });
      }
      return updated;
    }),

  create: premiumProcedure("meetings")
    .input(meetingsInsertSchema)
    .mutation(async ({ input, ctx }) => {
      const [created] = await db
        .insert(meetings)
        .values({
          ...input,
          userId: ctx.auth.user.id,
        })
        .returning();

      // Create Stream call w/ recording + transcription auto-on
      const call = streamVideo.video.call("default", created.id);
      await call.create({
        data: {
          created_by_id: ctx.auth.user.id,
          custom: {
            meetingId: created.id,
            meetingName: created.name,
          },
          settings_override: {
            transcription: {
              language: "en",
              mode: "auto-on",
              closed_caption_mode: "auto-on",
            },
            recording: {
              mode: "auto-on",
              quality: "1080p",
            },
          },
        },
      });

      // Ensure agent exists in Stream (so AI can join)
      const [agentRow] = await db
        .select()
        .from(agents)
        .where(eq(agents.id, created.agentId));

      if (!agentRow) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Agent not found" });
      }

      await upsertIntoStream({
        id: agentRow.id,
        name: agentRow.name,
        role: "user",
        image: generatedAvatarUri({
          seed: agentRow.name,
          variant: "botttsNeutral",
        }),
      });

      // Ensure host is present too
      await upsertIntoStream({
        id: ctx.auth.user.id,
        name: ctx.auth.user.name,
        role: "admin",
        image: ctx.auth.user.image,
      });

      return created;
    }),

  getOne: protectedProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input, ctx }) => {
      const [row] = await db
        .select({
          ...getTableColumns(meetings),
          agent: agents,
          duration: sql<number>`EXTRACT(EPOCH FROM (ended_at - started_at))`.as(
            "duration",
          ),
        })
        .from(meetings)
        .innerJoin(agents, eq(meetings.agentId, agents.id))
        .where(and(eq(meetings.id, input.id), eq(meetings.userId, ctx.auth.user.id)));

      if (!row) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Meeting not found" });
      }

      const transcript = await fetchAndHydrateTranscriptWithSpeakers(
        row.transcriptUrl ?? undefined,
      );

      return { ...row, transcript };
    }),

  getMany: protectedProcedure
    .input(
      z.object({
        page: z.number().default(DEFAULT_PAGE),
        pageSize: z
          .number()
          .min(MIN_PAGE_SIZE)
          .max(MAX_PAGE_SIZE)
          .default(DEFAULT_PAGE_SIZE),
        search: z.string().nullish(),
        agentId: z.string().nullish(),
        status: z
          .enum([
            MeetingStatus.Upcoming,
            MeetingStatus.Active,
            MeetingStatus.Cancelled,
            MeetingStatus.Processing,
            MeetingStatus.Completed,
          ])
          .nullish(),
      }),
    )
    .query(async ({ ctx, input }) => {
      const { search, page, pageSize, status, agentId } = input;

      const data = await db
        .select({
          ...getTableColumns(meetings),
          agent: agents,
          duration: sql<number>`EXTRACT(EPOCH FROM (ended_at - started_at))`.as(
            "duration",
          ),
        })
        .from(meetings)
        .innerJoin(agents, eq(meetings.agentId, agents.id))
        .where(
          and(
            eq(meetings.userId, ctx.auth.user.id),
            search ? ilike(meetings.name, `%${search}%`) : undefined,
            status ? eq(meetings.status, status) : undefined,
            agentId ? eq(meetings.agentId, agentId) : undefined,
          ),
        )
        .orderBy(desc(meetings.createdAt), desc(meetings.id))
        .limit(pageSize)
        .offset((page - 1) * pageSize);

      const [total] = await db
        .select({ count: count() })
        .from(meetings)
        .innerJoin(agents, eq(meetings.agentId, agents.id))
        .where(
          and(
            eq(meetings.userId, ctx.auth.user.id),
            search ? ilike(meetings.name, `%${search}%`) : undefined,
            status ? eq(meetings.status, status) : undefined,
            agentId ? eq(meetings.agentId, agentId) : undefined,
          ),
        );

      return {
        items: data,
        total: total.count,
        totalPages: Math.ceil(total.count / pageSize),
      };
    }),
});
