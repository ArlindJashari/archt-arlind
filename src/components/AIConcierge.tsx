import { useState, useRef, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { MessageCircle, X, Send, Sparkles } from "lucide-react";
import { streamChat, type ChatMessage } from "@/lib/ai-chat";
import ReactMarkdown from "react-markdown";

const SUGGESTIONS = [
  "I want a villa that feels like living in a sculpture",
  "Help me plan a romantic anniversary trip",
  "What villa suits a family reunion with design lovers?",
  "I need total silence and nature immersion",
];

const AIConcierge = () => {
  const { pathname } = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  // Phones: the button steps aside while reading down, so it never covers a card's own button.
  const [away, setAway] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 6) return;
      setAway(y > 80 && y > last);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const send = async (text: string) => {
    if (!text.trim() || isLoading) return;

    const userMsg: ChatMessage = { role: "user", content: text.trim() };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput("");
    setIsLoading(true);

    let assistantContent = "";

    const updateAssistant = (chunk: string) => {
      assistantContent += chunk;
      setMessages((prev) => {
        const last = prev[prev.length - 1];
        if (last?.role === "assistant") {
          return prev.map((m, i) =>
            i === prev.length - 1 ? { ...m, content: assistantContent } : m
          );
        }
        return [...prev, { role: "assistant", content: assistantContent }];
      });
    };

    await streamChat({
      messages: newMessages,
      onDelta: updateAssistant,
      onDone: () => setIsLoading(false),
      onError: (err) => {
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: `I apologize — ${err}. Please try again.` },
        ]);
        setIsLoading(false);
      },
    });
  };

  // The fullscreen quiz needs the whole screen for its answers.
  if (pathname === "/quiz/play") return null;

  return (
    <>
      {/* Floating trigger */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        // Phones: it steps aside while the hero's results take the screen, and on a villa page, whose booking bar is
        // the one action pinned to the foot (it would otherwise sit over the gallery's arrows and the text).
        className={`fixed bottom-6 max-lg:bottom-[calc(4.75rem+env(safe-area-inset-bottom))] right-6 z-nav w-14 h-14 max-sm:[html[data-hero-searching]_&]:hidden [html[data-booking-bar]_&]:bottom-24 max-sm:[html[data-booking-bar]_&]:hidden ${away ? "max-sm:pointer-events-none max-sm:translate-y-24" : ""} [html[data-menu-open]_&]:hidden border border-canvas/30 bg-ink text-canvas flex items-center justify-center shadow-float hover:opacity-90 transition-all duration-base ${
          isOpen ? "scale-0 opacity-0" : "scale-100 opacity-100"
        }`}
        aria-label="Open AI Concierge"
      >
        <MessageCircle className="w-6 h-6" />
      </button>

      {/* Chat panel: a card in the corner; on phones, the whole screen. Shut, it can't be reached at all. */}
      <div
        role="dialog"
        aria-label="AI Concierge"
        aria-hidden={!isOpen}
        {...{ inert: isOpen ? undefined : "" }}
        className={`fixed bottom-6 right-6 z-nav w-[380px] max-w-[calc(100vw-2rem)] h-[560px] max-h-[calc(100vh-3rem)] max-sm:inset-0 max-sm:h-[100dvh] max-sm:max-h-none max-sm:w-full max-sm:max-w-none max-sm:rounded-none max-sm:border-0 bg-canvas border border-ink/10 rounded-card shadow-float flex flex-col transition-all duration-base origin-bottom-right ${
          isOpen
            ? "scale-100 opacity-100 pointer-events-auto"
            : "scale-95 opacity-0 pointer-events-none"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-ink/10">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-ink" />
            <span className="text-micro uppercase text-ink-subtle">AI Concierge</span>
          </div>
          <button onClick={() => setIsOpen(false)} className="-m-2 flex size-10 items-center justify-center text-ink-soft hover:text-ink transition-colors" aria-label="Close AI Concierge">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Messages */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {messages.length === 0 && (
            <div className="space-y-4">
              <p className="text-small text-ink-soft">
                Welcome. I'm your AI concierge — tell me how you want to feel, and I'll find the architecture to match.
              </p>
              <div className="space-y-2">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => send(s)}
                    className="block w-full text-left text-caption px-3 py-2.5 border border-ink/15 rounded-control hover:bg-canvas-sunk hover:border-ink/40 transition-colors text-ink-soft"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[85%] text-small ${
                  msg.role === "user"
                    ? "bg-ink text-canvas px-4 py-2.5 rounded-card rounded-br-sm"
                    : "text-ink"
                }`}
              >
                {msg.role === "assistant" ? (
                  <div className="prose prose-sm prose-stone dark:prose-invert max-w-none [&_p]:mb-2 [&_li]:mb-0.5">
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                  </div>
                ) : (
                  msg.content
                )}
              </div>
            </div>
          ))}
          {isLoading && messages[messages.length - 1]?.role !== "assistant" && (
            <div className="flex gap-1 py-2">
              <span className="w-1.5 h-1.5 rounded-full bg-ink-subtle animate-bounce [animation-delay:0ms]" />
              <span className="w-1.5 h-1.5 rounded-full bg-ink-subtle animate-bounce [animation-delay:150ms]" />
              <span className="w-1.5 h-1.5 rounded-full bg-ink-subtle animate-bounce [animation-delay:300ms]" />
            </div>
          )}
        </div>

        {/* Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
          className="px-4 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] border-t border-ink/10 flex items-center gap-2"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="How do you want to feel?"
            // 16px on phones: smaller type makes iOS zoom the page in on focus.
            className="min-h-10 flex-1 bg-transparent text-body sm:text-small text-ink focus:outline-none placeholder:text-ink-soft"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="-mr-2 flex size-10 items-center justify-center text-ink disabled:opacity-30 hover:opacity-70 transition-opacity"
            aria-label="Send message"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </>
  );
};

export default AIConcierge;
