"use client";

import { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import type { Channel as StreamChannel } from "stream-chat";
import {
  useCreateChatClient,
  Chat,
  Channel,
  Thread,
  Window,
  MessageInput,
  MessageList,
} from "stream-chat-react";

import { useTRPC } from "@/trpc/client";
import { LoadingState } from "@/components/loading-state";

import "stream-chat-react/dist/css/v2/index.css";

interface ChatUIProps {
  meetingId: string;
  meetingName: string;
  userId: string;
  userName: string;
  userImage?: string;
}

export const ChatUI = ({
  meetingId,
  meetingName,
  userId,
  userName,
  userImage,
}: ChatUIProps) => {
  const trpc = useTRPC();
  const { mutateAsync: generateChatToken } = useMutation(
    trpc.meetings.generateChatToken.mutationOptions()
  );

  const [channel, setChannel] = useState<StreamChannel>();
  const client = useCreateChatClient({
    apiKey: process.env.NEXT_PUBLIC_STREAM_CHAT_API_KEY!,
    tokenOrProvider: generateChatToken,
    userData: {
      id: userId,
      name: userName,
      image: userImage,
    },
  });

  useEffect(() => {
    if (!client) return;

    const channel = client.channel("messaging", meetingId, {
      members: [userId],
    });

    setChannel(channel);
  }, [client, meetingId, userId]);

  if (!client) {
    return (
      <LoadingState
        title="Loading Chat"
        description="This may take a few seconds"
      />
    );
  }

  return (
    <div className="bg-gradient-to-b from-slate-900/80 to-slate-950/90 rounded-2xl border border-white/10 overflow-hidden shadow-[0_0_25px_rgba(56,189,248,0.2)] h-[calc(100vh-12rem)] flex flex-col">
      <Chat client={client}>
        <Channel channel={channel}>
          <Window>
            {/* Message List */}
            <MessageList />

            {/* Input */}
            <div className="border-t border-white/10 bg-slate-900/70 px-4 py-2">
              <MessageInput
                focus
                additionalTextareaProps={{
                  placeholder: "Type your message...",
                  className:
                    "rounded-xl border border-cyan-400/30 bg-slate-900/50 backdrop-blur-xl px-4 py-2 text-sm text-white placeholder:text-slate-400 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/40 transition-all",
                }}
              />
            </div>
          </Window>
          <Thread />
        </Channel>
      </Chat>
    </div>
  );
};
