import { LogInIcon } from "lucide-react";
import Link from "next/link";
import {
  DefaultVideoPlaceholder,
  StreamVideoParticipant,
  ToggleAudioPreviewButton,
  ToggleVideoPreviewButton,
  useCallStateHooks,
  VideoPreview,
} from "@stream-io/video-react-sdk";

import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { generatedAvatarUri } from "@/lib/avatar";

import "@stream-io/video-react-sdk/dist/css/styles.css";
import { motion } from "framer-motion";

interface Props {
  onJoin: () => void;
}

const DisabledVideoPreview = () => {
  const { data } = authClient.useSession();

  return (
    <DefaultVideoPlaceholder
      participant={
        {
          name: data?.user.name ?? "",
          image:
            data?.user.image ??
            generatedAvatarUri({
              seed: data?.user.name ?? "",
              variant: "initials",
            }),
        } as StreamVideoParticipant
      }
    />
  );
};

const AllowBrowserPermission = () => {
  return (
    <p className="text-sm text-red-400 font-medium text-center">
      Please grant your browser permission to access your camera and microphone
    </p>
  );
};

export const CallLobby = ({ onJoin }: Props) => {
  const { useCameraState, useMicrophoneState } = useCallStateHooks();

  const { hasBrowserPermission: hasMicPersmission } = useMicrophoneState();
  const { hasBrowserPermission: hasCameraPersmission } = useCameraState();

  const hasBrowserMediaPermission = hasCameraPersmission && hasMicPersmission;

  return (
    <div className="flex flex-col items-center justify-center h-full bg-gradient-to-br from-[#05060a] via-[#0b1120] to-[#071022]">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="py-6 px-10 flex flex-col items-center justify-center gap-y-6 
          bg-white/10 backdrop-blur-xl rounded-2xl shadow-[0_0_40px_rgba(0,200,255,0.2)]
          border border-white/10 max-w-lg w-full"
      >
        {/* Header */}
        <div className="flex flex-col gap-y-2 text-center">
          <h6 className="text-2xl font-semibold text-white">Ready to join?</h6>
          <p className="text-sm text-cyan-300/80">
            Set up your camera & mic before entering
          </p>
        </div>

        {/* Video Preview */}
        <div className="rounded-xl overflow-hidden border border-white/10 shadow-inner w-full">
          <VideoPreview
            DisabledVideoPreview={
              hasBrowserMediaPermission ? DisabledVideoPreview : AllowBrowserPermission
            }
          />
        </div>

        {/* Controls */}
        <div className="flex gap-x-4">
          <ToggleAudioPreviewButton />
          <ToggleVideoPreviewButton />
        </div>

        {/* Actions */}
        <div className="flex gap-x-3 justify-between w-full">
          <Button
            asChild
            variant="ghost"
            className="hover:bg-red-500/10 text-red-400"
          >
            <Link href="/meetings">Cancel</Link>
          </Button>
          <Button
            onClick={onJoin}
            className="flex items-center gap-x-2 bg-cyan-500/90 hover:bg-cyan-500 text-white shadow-[0_0_20px_rgba(0,200,255,0.4)]"
          >
            <LogInIcon className="w-4 h-4" />
            Join Call
          </Button>
        </div>
      </motion.div>
    </div>
  );
};
