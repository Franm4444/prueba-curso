import React, { useState, useRef, useEffect } from "react";
import { Send, Loader2 } from "lucide-react";
import { sendMessageStream } from "../lib/gemini";
import { ChatMessage, type Message } from "./ChatMessage";

export function ChatUI() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "model",
      content: "¡Hola! Soy tu asistente de Inteligencia Artificial. ¿En qué puedo ayudarte hoy?",
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMsg = input.trim();
    setInput("");
    
    const newUserMsg: Message = { id: Date.now().toString(), role: "user", content: userMsg };
    setMessages((prev) => [...prev, newUserMsg]);
    setIsLoading(true);

    try {
      const stream = sendMessageStream(userMsg);
      let started = false;
      const msgId = (Date.now() + 1).toString();

      for await (const chunk of stream) {
        if (!started) {
          setIsLoading(false);
          started = true;
          setMessages((prev) => [...prev, { id: msgId, role: "model", content: "" }]);
        }
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === msgId ? { ...msg, content: msg.content + chunk } : msg
          )
        );
      }
    } catch (error: any) {
      if (isLoading) setIsLoading(false);
      let errorDesc = error.message || "Lo siento, ha ocurrido un error al conectar con el servidor.";
      
      // Intentar extraer de JSON si viene codificado como string anidado
      try {
        const parsed = JSON.parse(error.message);
        if (parsed.error && typeof parsed.error.message === 'string') {
          const innerParsed = JSON.parse(parsed.error.message);
          if (innerParsed.error && innerParsed.error.message) {
            errorDesc = innerParsed.error.message;
          }
        }
      } catch (e) {
        // Ignorar si no se puede parsear
      }

      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: "model",
        content: "Error: " + errorDesc,
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-screen flex-col bg-[#0f172a] text-slate-200 font-sans overflow-hidden relative">
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-600/20 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-purple-600/20 rounded-full blur-[120px]"></div>
        <div className="absolute top-[20%] right-[10%] w-[30%] h-[30%] bg-emerald-500/10 rounded-full blur-[100px]"></div>
      </div>
      
      <div className="relative z-10 flex h-full flex-col">
        <header className="sticky top-0 z-10 flex h-14 items-center justify-center border-b border-white/10 bg-white/5 backdrop-blur-xl">
          <h1 className="text-sm font-semibold tracking-tight text-white">Asistente AI</h1>
        </header>
        
        <main className="flex-1 overflow-y-auto">
        <div className="pb-32">
          {messages.map((message) => (
            <ChatMessage key={message.id} message={message} />
          ))}
          {isLoading && (
            <div className="flex w-full gap-4 px-4 py-8 sm:px-6 bg-black/20 border-y border-white/5 backdrop-blur-sm z-10 relative">
              <div className="flex max-w-3xl mx-auto w-full gap-5 text-slate-400 items-center pl-13">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span className="text-sm font-mono animate-pulse">Escribiendo...</span>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>
      </main>

      <div className="fixed bottom-0 left-0 w-full bg-gradient-to-t from-[#0f172a] via-[#0f172a] to-transparent pt-20 pb-6 px-4">
        <div className="mx-auto max-w-3xl">
          <form
            onSubmit={handleSubmit}
            className="flex items-end gap-2 rounded-2xl border border-white/10 bg-white/5 p-2 pr-2 shadow-xl backdrop-blur-xl focus-within:border-white/20 transition-all"
          >
            <textarea
              className="max-h-32 min-h-12 w-full resize-none border-0 bg-transparent px-4 py-3 text-sm text-white placeholder-slate-400 focus:outline-none focus:ring-0"
              placeholder="Escribe tu mensaje..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit(e);
                }
              }}
              rows={1}
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="mb-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-600/30 transition-all hover:bg-blue-500 disabled:opacity-50 disabled:shadow-none"
            >
              <Send size={18} />
            </button>
          </form>
          <div className="mt-3 text-center text-xs text-slate-500">
            Desarrollado con Gemini API y React
          </div>
        </div>
      </div>
      </div>
    </div>
  );
}
