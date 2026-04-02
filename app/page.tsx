"use client";

import { useState, FormEvent, useRef, useEffect } from "react";

interface Message {
  id: string;
  text: string;
  timestamp: string;
}

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState("");
  const scrollEndRef = useRef<HTMLDivElement>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const messageText = inputText.trim();
    const timestampStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    // Local update for immediate feedback
    const newMessage: Message = {
      id: Date.now().toString(),
      text: messageText,
      timestamp: timestampStr,
    };
    setMessages((prev) => [...prev, newMessage]);
    setInputText("");

    // GAS Integration
    const GAS_URL = process.env.NEXT_PUBLIC_GAS_WEB_APP_URL;

    if (GAS_URL && GAS_URL.startsWith("https")) {
      fetch(GAS_URL, {
        method: "POST",
        mode: "no-cors",
        headers: {
          "Content-Type": "text/plain",
        },
        body: JSON.stringify({
          message: messageText,
          timestamp: new Date().toISOString(),
        }),
      })
        .then(() => console.log("Sync request sent to Google Sheets"))
        .catch((err) => console.error("Sync error:", err));
    } else {
      console.warn("GAS URL is not set or invalid. Skipping sync.");
    }
  };

  // Scroll to bottom when messages update
  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="flex h-screen flex-col bg-[#f8fafc] text-slate-900 dark:bg-[#0f172a] dark:text-slate-100 font-sans transition-colors duration-300">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/70 px-6 py-4 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/70">
        <div className="mx-auto flex max-w-2xl items-center justify-between">
          <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent dark:from-blue-400 dark:to-indigo-400">
            Message Stack
          </h1>
          <div className="flex items-center gap-2">
             <span className="flex h-2 w-2 rounded-full bg-green-500 animate-pulse"></span>
             <span className="text-sm font-medium text-slate-500 dark:text-slate-400">{messages.length} messages</span>
          </div>
        </div>
      </header>

      {/* Main Content (Message List) */}
      <main className="flex-1 overflow-y-auto px-4 py-8">
        <div className="mx-auto flex max-w-2xl flex-col gap-4">
          {messages.length === 0 ? (
            <div className="mt-20 text-center animate-in fade-in zoom-in duration-700">
              <div className="mb-4 text-6xl opacity-20">💬</div>
              <p className="text-slate-500 dark:text-slate-400">시작하려면 메시지를 입력하세요.</p>
            </div>
          ) : (
            messages.map((message) => (
              <div
                key={message.id}
                className="group relative animate-in slide-in-from-bottom-4 fade-in duration-300"
              >
                <div className="relative overflow-hidden rounded-2xl bg-white p-4 shadow-sm border border-slate-100 transition-all hover:shadow-md dark:bg-slate-800 dark:border-slate-700">
                  <div className="flex items-start justify-between">
                    <p className="text-base leading-relaxed text-slate-800 dark:text-slate-200">
                      {message.text}
                    </p>
                    <span className="ml-4 whitespace-nowrap text-[10px] font-medium text-slate-400 uppercase tracking-wider">
                      {message.timestamp}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
          <div ref={scrollEndRef} />
        </div>
      </main>

      {/* Input Area */}
      <footer className="sticky bottom-0 border-t border-slate-200 bg-white/80 p-6 backdrop-blur-lg dark:border-slate-800 dark:bg-slate-900/80">
        <div className="mx-auto max-w-2xl">
          <form onSubmit={handleSubmit} className="flex gap-3">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="메시지를 여기에 입력하세요..."
              className="flex-1 rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 outline-none transition-all placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-slate-700 dark:bg-slate-800/50 dark:placeholder:text-slate-500 dark:focus:border-blue-400 dark:focus:ring-blue-400/10"
            />
            <button
              type="submit"
              disabled={!inputText.trim()}
              className="flex items-center justify-center rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition-all hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-500/25 active:scale-95 disabled:pointer-events-none disabled:opacity-50 dark:bg-blue-500 dark:hover:bg-blue-400"
            >
              전송
            </button>
          </form>
          <div className="mt-3 text-center text-[10px] text-slate-400 uppercase tracking-[0.1em] font-medium">
            Shift + Enter for multi-line
          </div>
        </div>
      </footer>
    </div>
  );
}
