"use client";

import { trpc } from "@/trpc/client";
import { useState } from "react";

export function CreateMeetingButton() {
  const singleMeeting = trpc.meetings.create.useMutation();
  const multiMeeting = trpc.meetings.createMultiUser.useMutation();

  const [loadingType, setLoadingType] = useState<"single" | "multi" | null>(null);

  // ------------------------------
  // 🧠 Create Single-User Meeting
  // ------------------------------
  const handleCreateSingle = async () => {
    setLoadingType("single");
    try {
      // ✅ Only send what the backend schema expects
      const res = await singleMeeting.mutateAsync({
        name: "Single Meeting",
        agentId: "none",
      });

      alert(`✅ Single-user meeting created!\n${res.name}`);
      window.location.href = `/call/${res.id}`;
    } catch (err) {
      console.error("❌ Failed to create single-user meeting:", err);
      alert("Something went wrong while creating single-user meeting!");
    } finally {
      setLoadingType(null);
    }
  };

  // ------------------------------
  // 👥 Create Multi-User Meeting
  // ------------------------------
  const handleCreateMulti = async () => {
    setLoadingType("multi");
    try {
      const res = await multiMeeting.mutateAsync({ name: "Multi-User Meeting" });

      if (res.shareLink) {
        await navigator.clipboard.writeText(res.shareLink);
        alert(`👥 Multi-user meeting link copied:\n${res.shareLink}`);
      } else {
        alert("Multi-user meeting created successfully!");
      }

      window.location.href = `/call/${res.id}`;
    } catch (err) {
      console.error("❌ Failed to create multi-user meeting:", err);
      alert("Something went wrong while creating multi-user meeting!");
    } finally {
      setLoadingType(null);
    }
  };

  return (
    <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-6">
      <button
        onClick={handleCreateSingle}
        disabled={loadingType !== null}
        className="px-5 py-2.5 bg-blue-600 text-white font-semibold rounded-xl shadow-md hover:bg-blue-700 transition-all disabled:opacity-60"
      >
        {loadingType === "single" ? "Creating..." : "🧠 Create Single-User Meeting"}
      </button>

      <button
        onClick={handleCreateMulti}
        disabled={loadingType !== null}
        className="px-5 py-2.5 bg-green-600 text-white font-semibold rounded-xl shadow-md hover:bg-green-700 transition-all disabled:opacity-60"
      >
        {loadingType === "multi" ? "Creating..." : "👥 Create Multi-User Meeting"}
      </button>
    </div>
  );
}
