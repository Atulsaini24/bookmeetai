"use client";

import { useState } from "react";
import { trpc } from "@/trpc/client"
import { Button } from "@/components/ui/button";
import { CopyIcon, Loader2 } from "lucide-react";

export function InviteGuestButton({ meetingId }: { meetingId: string }) {
  const [inviteUrl, setInviteUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const guestMutation = trpc.meetings.generateGuestTokens.useMutation({
  onSuccess: (data: { guestId: string; chatToken: string; videoToken: string }) => {
    const url = `${window.location.origin}/join?meetingId=${meetingId}&guestId=${data.guestId}&token=${data.videoToken}`;
    setInviteUrl(url);
  },
});


  const handleCopy = async () => {
    if (inviteUrl) {
      await navigator.clipboard.writeText(inviteUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <Button
        variant="outline"
        onClick={() =>
          guestMutation.mutate({
            displayName: "Guest User", // you can make this dynamic with a modal
          })
        }
        disabled={guestMutation.isPending}
      >
        {guestMutation.isPending ? (
          <Loader2 className="animate-spin size-4" />
        ) : (
          "Generate Invite"
        )}
      </Button>

      {inviteUrl && (
        <Button variant="secondary" size="sm" onClick={handleCopy}>
          <CopyIcon className="size-4 mr-1" />
          {copied ? "Copied!" : "Copy Link"}
        </Button>
      )}
    </div>
  );
}
