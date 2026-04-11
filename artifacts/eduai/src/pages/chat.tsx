import { useState, useRef, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useGetChatHistory, getGetChatHistoryQueryKey, useSendChatMessage, useClearChatHistory } from "@workspace/api-client-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Send, Bot, User, Trash2, Loader2, Sparkles } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";

interface LocalMessage {
  role: string;
  content: string;
}

export default function Chatbot() {
  const { user } = useAuth();
  const [input, setInput] = useState("");
  const [localMessages, setLocalMessages] = useState<LocalMessage[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const studentId = user?.role === "student" ? user.userId : undefined;

  const { data: history, isLoading } = useGetChatHistory(
    studentId ?? 0,
    {
      query: {
        queryKey: getGetChatHistoryQueryKey(studentId ?? 0),
        enabled: !!studentId,
      }
    }
  );

  const sendMutation = useSendChatMessage();
  const clearMutation = useClearChatHistory();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [history, localMessages, sendMutation.isPending]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const message = input;
    setInput("");

    const userMsg: LocalMessage = { role: "user", content: message };
    if (!studentId) {
      setLocalMessages(prev => [...prev, userMsg]);
    }

    sendMutation.mutate({
      data: {
        message,
        studentId,
        role: user?.role,
      } as any
    }, {
      onSuccess: (res) => {
        if (studentId) {
          queryClient.invalidateQueries({ queryKey: getGetChatHistoryQueryKey(studentId) });
        } else {
          setLocalMessages(prev => [...prev, { role: "assistant", content: res.reply }]);
        }
      },
      onError: (err) => {
        toast({
          variant: "destructive",
          title: "Failed to send message",
          description: (err.data as any)?.error || "An error occurred."
        });
        if (!studentId) {
          setLocalMessages(prev => prev.filter(m => m !== userMsg));
        }
        setInput(message);
      }
    });
  };

  const handleClear = () => {
    if (studentId) {
      clearMutation.mutate({ studentId }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetChatHistoryQueryKey(studentId) });
          toast({ title: "Chat cleared", description: "Your conversation history has been reset." });
        }
      });
    } else {
      setLocalMessages([]);
    }
  };

  const dbMessages = history ?? [];
  const displayMessages: LocalMessage[] = studentId
    ? dbMessages.map(m => ({ role: m.role, content: m.content }))
    : localMessages;

  const hasMessages = displayMessages.length > 0;
  const canClear = hasMessages && !clearMutation.isPending;

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col space-y-4 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-heading font-bold text-foreground flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" /> CampusGPT Chat
          </h1>
          <p className="text-muted-foreground text-sm">Ask questions, get help with studies, or seek guidance.</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleClear}
          disabled={!canClear}
          className="text-muted-foreground border-border/50"
        >
          <Trash2 className="h-4 w-4 mr-2" /> Clear Chat
        </Button>
      </div>

      <Card className="flex-1 glass-card border-none flex flex-col overflow-hidden shadow-lg">
        <ScrollArea className="flex-1 p-4" ref={scrollRef}>
          {isLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-16 w-3/4 rounded-2xl rounded-tl-sm" />
              <Skeleton className="h-16 w-3/4 rounded-2xl rounded-tr-sm ml-auto" />
              <Skeleton className="h-24 w-3/4 rounded-2xl rounded-tl-sm" />
            </div>
          ) : !hasMessages ? (
            <div className="h-full flex flex-col items-center justify-center text-center opacity-50 my-12">
              <Bot className="h-12 w-12 mb-4 text-primary" />
              <h3 className="text-lg font-medium">How can I help you today?</h3>
              <p className="text-sm">Try asking about DBMS, DSA, exam strategies, or career advice.</p>
            </div>
          ) : (
            <div className="space-y-6 pb-4">
              <AnimatePresence initial={false}>
                {displayMessages.map((msg, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex items-start gap-3 ${msg.role === "user" ? "flex-row-reverse" : ""}`}
                  >
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                      msg.role === "user"
                        ? "bg-primary text-primary-foreground"
                        : "bg-secondary/50 text-secondary-foreground"
                    }`}>
                      {msg.role === "user" ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                    </div>
                    <div className={`max-w-[80%] rounded-2xl px-5 py-3 ${
                      msg.role === "user"
                        ? "bg-primary text-primary-foreground rounded-tr-sm shadow-md shadow-primary/20"
                        : "bg-card/50 border border-card-border rounded-tl-sm backdrop-blur-sm"
                    }`}>
                      <p className="text-sm whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                    </div>
                  </motion.div>
                ))}
                {sendMutation.isPending && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-start gap-3"
                  >
                    <div className="w-8 h-8 rounded-full bg-secondary/50 text-secondary-foreground flex items-center justify-center flex-shrink-0">
                      <Bot className="h-4 w-4" />
                    </div>
                    <div className="bg-card/50 border border-card-border rounded-2xl rounded-tl-sm px-5 py-4 backdrop-blur-sm flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-primary/50 animate-bounce" style={{ animationDelay: "0ms" }} />
                      <span className="w-2 h-2 rounded-full bg-primary/50 animate-bounce" style={{ animationDelay: "150ms" }} />
                      <span className="w-2 h-2 rounded-full bg-primary/50 animate-bounce" style={{ animationDelay: "300ms" }} />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </ScrollArea>
        <div className="p-4 border-t border-border/40 bg-background/50 backdrop-blur-md">
          <form onSubmit={handleSend} className="flex items-center gap-2">
            <Input
              placeholder="Type your message..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="flex-1 rounded-full h-12 px-6 bg-background border-border/50 focus-visible:ring-primary/50"
              disabled={sendMutation.isPending || isLoading}
            />
            <Button
              type="submit"
              size="icon"
              className="h-12 w-12 rounded-full rounded-tl-sm shadow-md shadow-primary/20"
              disabled={!input.trim() || sendMutation.isPending || isLoading}
            >
              {sendMutation.isPending ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
            </Button>
          </form>
        </div>
      </Card>
    </div>
  );
}
