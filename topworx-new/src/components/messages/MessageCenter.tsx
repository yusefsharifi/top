import React, { useState, useCallback } from "react";
import { Box, CircularProgress, Typography, Divider } from "@mui/material";
import { useConversations, useMessages, useSendMessage } from "../../api/messages";
import { ConversationList } from "./ConversationList";
import { MessageThread } from "./MessageThread";
import { MessageInput } from "./MessageInput";
import { useMessageSocket } from "../../api/messages/useMessageSocket";

// فرض: userId را از context یا auth بگیر
const userId = "1"; // به صورت داینامیک جایگزین کن

export const MessageCenter: React.FC = () => {
  const [liveMessages, setLiveMessages] = useState<Message[]>([]);

  useMessageSocket(selectedId || "", useCallback((msg: Message) => {
  setLiveMessages((prev) => [...prev, msg]);
  }, []));

  const allMessages = [...messages, ...liveMessages];

  const { data: conversations = [], isLoading: loadingConvs } = useConversations();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const { data: messages = [], isLoading: loadingMsgs } = useMessages(selectedId || "");
  const { mutate: sendMessage, isLoading: sending } = useSendMessage(selectedId || "");

  return (
    <Box display="flex" height={500} bgcolor="#fff" borderRadius={2} boxShadow={2} overflow="hidden">
      <ConversationList
        conversations={conversations}
        selectedId={selectedId}
        onSelect={setSelectedId}
      />
      <Divider orientation="vertical" flexItem />
      <Box flex={1} display="flex" flexDirection="column">
        {loadingMsgs ? (
          <Box flex={1} display="flex" alignItems="center" justifyContent="center">
            <CircularProgress />
          </Box>
        ) : selectedId ? (
          <>
            <MessageThread messages={allMessages} userId={userId} />
            <MessageInput onSend={(msg) => sendMessage(msg)} disabled={sending} />
          </>
        ) : (
          <Box flex={1} display="flex" alignItems="center" justifyContent="center">
            <Typography color="text.secondary">یک گفتگو را انتخاب کنید</Typography>
          </Box>
        )}
      </Box>
    </Box>
  );
};