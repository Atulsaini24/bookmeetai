"use client";

import { useEffect } from "react";
import { trpc } from "@/trpc/client";
import { toast } from "sonner";

interface JoinMeetingClientProps {
  meetingId: string;
}

export function JoinMeetingClient({ meetingId }: JoinMeetingClientProps) {
  const joinMutation = trpc.meetings.joinMultiUser.useMutation();

  useEffect(() => {
    const joinMeeting = async () => {
      try {
        const res = await joinMutation.mutateAsync({ meetingId });
        console.log("✅ Joined meeting:", res);
        toast.success("You’ve joined the meeting!");
      } catch (err) {
        console.error("❌ Failed to join meeting:", err);
        toast.error("Could not join meeting.");
      }
    };

    joinMeeting();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [meetingId]);

  return null; // no UI — runs automatically
}
