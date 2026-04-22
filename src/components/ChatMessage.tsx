import React from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Bot, User } from "lucide-react";
import { cn } from "../lib/utils";

export type MessageRole = "user" | "model";

export interface Message {
  id: string;
  role: MessageRole;
  content: string;
}

interface ChatMessageProps {
  message: Message;
}

export function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === "user";

  return (
    <div
      className={cn(
        "flex w-full gap-4 px-4 py-8 sm:px-6 relative z-10",
        isUser ? "bg-transparent text-slate-200" : "bg-black/20 border-y border-white/5 backdrop-blur-sm text-slate-300"
      )}
    >
      <div className="flex max-w-3xl mx-auto w-full gap-5">
        <div
          className={cn(
            "flex h-8 w-8 shrink-0 select-none items-center justify-center rounded-lg shadow-lg",
            isUser 
              ? "bg-blue-500 text-white shadow-blue-500/20" 
              : "bg-purple-600/20 text-purple-400 border border-purple-500/20"
          )}
        >
          {isUser ? <User size={16} /> : <Bot size={16} />}
        </div>
        <div className="flex-1 space-y-2 overflow-hidden text-sm leading-relaxed">
          <div className="markdown-body">
            <Markdown remarkPlugins={[remarkGfm]}>{message.content}</Markdown>
          </div>
        </div>
      </div>
    </div>
  );
}
