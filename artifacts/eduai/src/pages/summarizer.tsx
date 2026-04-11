import { useState } from "react";
import { useSummarizeText } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { FileText, Loader2, Sparkles, TrendingDown, Type } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Progress } from "@/components/ui/progress";

export default function Summarizer() {
  const [text, setText] = useState("");
  const [title, setTitle] = useState("");
  const { toast } = useToast();
  
  const summarizeMutation = useSummarizeText();

  const handleSummarize = () => {
    if (!text.trim() || text.length < 50) {
      toast({
        title: "Text too short",
        description: "Please provide at least 50 characters to summarize.",
        variant: "destructive"
      });
      return;
    }

    summarizeMutation.mutate({
      data: { text, title: title.trim() || undefined }
    });
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-3xl font-heading font-bold text-foreground flex items-center gap-2">
          <FileText className="h-6 w-6 text-primary" /> AI Summarizer
        </h1>
        <p className="text-muted-foreground mt-1">Paste long lecture notes, articles, or transcripts to get a concise summary.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="glass-card border-none shadow-lg flex flex-col">
          <CardHeader>
            <CardTitle>Input Text</CardTitle>
            <CardDescription>Paste your content here</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col gap-4">
            <Input 
              placeholder="Title (Optional)" 
              value={title} 
              onChange={(e) => setTitle(e.target.value)} 
              className="bg-background/50 border-border/50"
            />
            <Textarea
              placeholder="Paste your text here (minimum 50 characters)..."
              className="flex-1 min-h-[300px] resize-none bg-background/50 border-border/50"
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
            <Button 
              className="w-full gap-2 shadow-md shadow-primary/20 h-12 text-md" 
              onClick={handleSummarize}
              disabled={summarizeMutation.isPending || text.length < 10}
            >
              {summarizeMutation.isPending ? <Loader2 className="h-5 w-5 animate-spin" /> : <Sparkles className="h-5 w-5" />}
              {summarizeMutation.isPending ? "Generating Summary..." : "Summarize Content"}
            </Button>
          </CardContent>
        </Card>

        <Card className="glass-card border-none shadow-lg flex flex-col bg-primary/5">
          <CardHeader>
            <CardTitle>Result</CardTitle>
            <CardDescription>Your AI-generated summary</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col">
            <AnimatePresence mode="wait">
              {summarizeMutation.data ? (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-6"
                >
                  <div className="grid grid-cols-3 gap-4 mb-6">
                    <div className="bg-background/50 p-4 rounded-xl text-center border border-border/40">
                      <div className="flex items-center justify-center text-muted-foreground mb-1">
                        <Type className="h-4 w-4 mr-1" /> Original
                      </div>
                      <div className="text-xl font-bold">{summarizeMutation.data.originalWordCount}</div>
                    </div>
                    <div className="bg-primary/10 p-4 rounded-xl text-center border border-primary/20 text-primary">
                      <div className="flex items-center justify-center mb-1">
                        <TrendingDown className="h-4 w-4 mr-1" /> Reduction
                      </div>
                      <div className="text-xl font-bold">{summarizeMutation.data.reductionPercent}%</div>
                    </div>
                    <div className="bg-background/50 p-4 rounded-xl text-center border border-border/40">
                      <div className="flex items-center justify-center text-muted-foreground mb-1">
                        <FileText className="h-4 w-4 mr-1" /> Summary
                      </div>
                      <div className="text-xl font-bold">{summarizeMutation.data.summaryWordCount}</div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <h3 className="font-heading font-semibold text-lg mb-2">Summary</h3>
                      <p className="text-muted-foreground leading-relaxed bg-background/50 p-4 rounded-xl border border-border/40">
                        {summarizeMutation.data.summary}
                      </p>
                    </div>

                    <div>
                      <h3 className="font-heading font-semibold text-lg mb-2">Key Points</h3>
                      <ul className="space-y-2">
                        {summarizeMutation.data.keyPoints.map((point, idx) => (
                          <li key={idx} className="flex gap-2 items-start bg-background/50 p-3 rounded-xl border border-border/40">
                            <span className="w-6 h-6 rounded-full bg-primary/20 text-primary flex items-center justify-center flex-shrink-0 text-xs font-bold mt-0.5">
                              {idx + 1}
                            </span>
                            <span className="text-muted-foreground">{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </motion.div>
              ) : summarizeMutation.isPending ? (
                <div className="flex-1 flex flex-col items-center justify-center opacity-50 space-y-4">
                  <Loader2 className="h-10 w-10 text-primary animate-spin" />
                  <p>Processing your text...</p>
                  <Progress value={45} className="w-1/2" />
                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center opacity-40 text-center">
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                    <Sparkles className="h-8 w-8 text-primary" />
                  </div>
                  <p>Your summary will appear here.</p>
                </div>
              )}
            </AnimatePresence>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
