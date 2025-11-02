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
  isNotNull, // ✅ correct Drizzle helper
} from "drizzle-orm";

import { db } from "@/db";
import { agents, meetings, meetingParticipants, user } from "@/db/schema";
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

/** Ensure user exists in Stream Video + Chat */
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

  await streamVideo.upsertUsers([{ id, name, role, image: safeImage }]);
  await streamChat.upsertUser({ id, name, role, image: safeImage });
}

/** Decorate transcript with speaker info */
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

  generateChatToken: protectedProcedure.mutation(async ({ ctx }) => {
    await upsertIntoStream({
      id: ctx.auth.user.id,
      name: ctx.auth.user.name,
      role: "admin",
      image: ctx.auth.user.image,
    });
    return streamChat.createToken(ctx.auth.user.id);
  }),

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
      exp: now + 3600,
    });
  }),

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
        .where(
          and(eq(meetings.id, input.id), eq(meetings.userId, ctx.auth.user.id)),
        )
        .limit(1);

      if (!existingMeeting)
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Meeting not found",
        });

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

      if (!removed)
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Meeting not found",
        });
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

      if (!updated)
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Meeting not found",
        });
      return updated;
    }),

  /* --------------------------------- SINGLE-USER -------------------------------- */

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

      const [agentRow] = await db
        .select()
        .from(agents)
        .where(eq(agents.id, created.agentId!))
        .limit(1);

      if (!agentRow)
        throw new TRPCError({ code: "NOT_FOUND", message: "Agent not found" });

      await upsertIntoStream({
        id: agentRow.id,
        name: agentRow.name,
        role: "user",
        image: generatedAvatarUri({
          seed: agentRow.name,
          variant: "botttsNeutral",
        }),
      });

      await upsertIntoStream({
        id: ctx.auth.user.id,
        name: ctx.auth.user.name,
        role: "admin",
        image: ctx.auth.user.image,
      });

      return created;
    }),

  /* ------------------------------- SINGLE FETCH ------------------------------- */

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
        .leftJoin(
          agents,
          and(isNotNull(meetings.agentId), eq(meetings.agentId, agents.id)),
        )
        .where(eq(meetings.id, input.id))

        .limit(1);

      if (!row)
        throw new TRPCError({ code: "NOT_FOUND", message: "Meeting not found" });

      const transcript = await fetchAndHydrateTranscriptWithSpeakers(
        row.transcriptUrl ?? undefined,
      );

      return { ...row, transcript };
    }),

  /* ------------------------------- MULTI FETCH ------------------------------- */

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

      const filters = and(
        eq(meetings.userId, ctx.auth.user.id),
        search ? ilike(meetings.name, `%${search}%`) : undefined,
        status ? eq(meetings.status, status) : undefined,
        agentId ? eq(meetings.agentId, agentId) : undefined,
      );

      const data = await db
        .select({
          ...getTableColumns(meetings),
          agent: agents,
          duration: sql<number>`EXTRACT(EPOCH FROM (ended_at - started_at))`.as(
            "duration",
          ),
        })
        .from(meetings)
        .leftJoin(
          agents,
          and(isNotNull(meetings.agentId), eq(meetings.agentId, agents.id)),
        )
        .where(filters)
        .orderBy(desc(meetings.createdAt), desc(meetings.id))
        .limit(pageSize)
        .offset((page - 1) * pageSize);

      const [total] = await db
        .select({ count: count() })
        .from(meetings)
        .leftJoin(
          agents,
          and(isNotNull(meetings.agentId), eq(meetings.agentId, agents.id)),
        )
        .where(filters);

      return {
        items: data,
        total: total.count,
        totalPages: Math.ceil(total.count / pageSize),
      };
    }),

  /* ------------------------------- MULTI-USER ------------------------------- */

 createMultiUser: protectedProcedure
  .input(z.object({ name: z.string().default("New Multi-User Meeting") }))
  .mutation(async ({ ctx, input }) => {
    try {
      const meetingId = nanoid();
      const SILENT_AGENT_ID = "silent-ai-agent";

      // 🟢 Step 1: Ensure silent agent exists
      const [existingAgent] = await db
        .select()
        .from(agents)
        .where(eq(agents.id, SILENT_AGENT_ID))
        .limit(1);

      if (!existingAgent) {
        await db.insert(agents).values({
          id: SILENT_AGENT_ID,
          name: "Silent AI Observer",
          userId: ctx.auth.user.id, // or 'system' if you prefer
          instructions: "Silent AI observer agent (does not speak).",
        });
        console.log("✅ Created silent AI agent");
      }

      // 🟢 Step 2: Create meeting
      const [created] = await db
        .insert(meetings)
        .values({
          id: meetingId,
          name: input.name,
          userId: ctx.auth.user.id,
          meetingType: "multi",
          agentId: SILENT_AGENT_ID, // guaranteed to exist now ✅
        })
        .returning();

      // 🟢 Step 3: Create Stream call
// ✅ Step 3: Create Stream call
// ✅ Step 3: Create Stream call
const call = streamVideo.video.call("default", meetingId);
await call.create({
  data: {
    created_by_id: ctx.auth.user.id,
    custom: { meetingId, meetingName: input.name },
    settings_override: {
      recording: {
        mode: "auto-on", // ✅ recording enabled
        quality: "720p", // ✅ specify video quality
      },
      transcription: {
        language: "en",
        mode: "auto-on",
        closed_caption_mode: "auto-on",
      },
    },
  },
});



      // 🟢 Step 4: Add host as participant
      await db.insert(meetingParticipants).values({
        id: nanoid(),
        meetingId,
        userId: ctx.auth.user.id,
        role: "host",
      });

      // 🟢 Step 5: Generate share link
      const baseUrl =
        process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
      const shareLink = `${baseUrl}/call/${meetingId}`;

      return { ...created, shareLink };
    } catch (err: any) {
      console.error("❌ Error creating multi-user meeting:", err);
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: err.message || "Failed to create multi-user meeting",
      });
    }
  }),



  joinMultiUser: protectedProcedure
    .input(z.object({ meetingId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.auth.user.id;
      const meetingId = input.meetingId;

      const [existingMeeting] = await db
        .select()
        .from(meetings)
        .where(eq(meetings.id, meetingId))
        .limit(1);

      if (!existingMeeting)
        throw new TRPCError({ code: "NOT_FOUND", message: "Meeting not found" });

      if (existingMeeting.meetingType !== "multi")
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Not a multi-user meeting",
        });

      const [existingParticipant] = await db
        .select()
        .from(meetingParticipants)
        .where(
          and(
            eq(meetingParticipants.meetingId, meetingId),
            eq(meetingParticipants.userId, userId),
          ),
        )
        .limit(1);

      if (!existingParticipant) {
        await db.insert(meetingParticipants).values({
          id: nanoid(),
          meetingId,
          userId,
          role: "participant",
        });
      }

      return { success: true, meetingId };
    }),

  getMultiParticipants: protectedProcedure
    .input(z.object({ meetingId: z.string() }))
    .query(async ({ input }) => {
      const participants = await db
        .select()
        .from(meetingParticipants)
        .where(eq(meetingParticipants.meetingId, input.meetingId));

      return participants;
    }),
});
