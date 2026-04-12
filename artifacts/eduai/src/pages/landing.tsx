import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { Sparkles, Brain, BookOpen, ArrowRight, GraduationCap, Compass } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background relative overflow-hidden font-sans">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/20 via-background to-secondary/20 z-0" />
      
      <nav className="relative z-10 flex items-center justify-between p-6 lg:px-12">
        <div className="flex items-center gap-2">
          <div className="h-10 w-10 rounded-xl bg-primary/20 flex items-center justify-center text-primary font-bold text-xl">
            C
          </div>
          <span className="font-heading font-semibold text-2xl tracking-tight">CampusGPT</span>
        </div>
        <Link href="/login">
          <Button variant="secondary" className="rounded-full px-6 glass-card border-none hover:bg-white/50 dark:hover:bg-black/50 transition-all">
            Sign In
          </Button>
        </Link>
      </nav>

      <main className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12 pt-20 pb-32 flex flex-col items-center text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card text-sm font-medium mb-8 text-primary"
        >
          <Sparkles className="h-4 w-4" />
          <span>AI-powered academic productivity</span>
        </motion.div>

        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-5xl lg:text-7xl font-heading font-bold tracking-tight text-foreground max-w-4xl leading-tight mb-6"
        >
          AI-powered productivity for modern education.
        </motion.h1>

        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="text-xl text-foreground/70 max-w-2xl mb-10 leading-relaxed"
        >
          Designed for students and faculty to simplify coursework, automate academic tasks, and enhance teaching and learning through intelligent assistance.
        </motion.p>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="flex items-center gap-4"
        >
          <Link href="/login">
            <Button size="lg" className="rounded-full px-8 h-14 text-lg gap-2 shadow-lg shadow-primary/25">
              Get Started <ArrowRight className="h-5 w-5" />
            </Button>
          </Link>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.5 }}
          className="mt-24 w-full space-y-6"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-2">
            <div className="glass-card px-5 py-3 rounded-2xl flex items-center gap-2">
              <GraduationCap className="h-4 w-4 text-primary flex-shrink-0" />
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">For Students</span>
            </div>
            <div className="glass-card px-5 py-3 rounded-2xl flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-blue-500 flex-shrink-0" />
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">For Faculty</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 w-full">
            <div className="glass-card p-7 rounded-3xl text-left hover:-translate-y-2 transition-transform duration-300 border-l-2 border-primary/30">
              <div className="h-11 w-11 rounded-2xl bg-primary/10 flex items-center justify-center text-primary mb-5">
                <Brain className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-semibold mb-2">AI Chat Assistant</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">Ask any academic question and get instant, structured answers on any topic.</p>
            </div>
            <div className="glass-card p-7 rounded-3xl text-left hover:-translate-y-2 transition-transform duration-300 border-l-2 border-primary/30">
              <div className="h-11 w-11 rounded-2xl bg-primary/10 flex items-center justify-center text-primary mb-5">
                <Sparkles className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-semibold mb-2">AI Summarizer</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">Turn long lecture notes into concise bullet points in seconds.</p>
            </div>
            <div className="glass-card p-7 rounded-3xl text-left hover:-translate-y-2 transition-transform duration-300 border-l-2 border-blue-400/40">
              <div className="h-11 w-11 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-500 mb-5">
                <BookOpen className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Timetable & Courses</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">Track CGPA, attendance, and daily class schedule from one clean dashboard.</p>
            </div>
            <div className="glass-card p-7 rounded-3xl text-left hover:-translate-y-2 transition-transform duration-300 border-l-2 border-purple-400/40">
              <div className="h-11 w-11 rounded-2xl bg-purple-500/10 flex items-center justify-center text-purple-500 mb-5">
                <Compass className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Career & Academic Guidance</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">AI-personalised career paths, salary data, and study improvement plans.</p>
            </div>
          </div>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 1 }}
          className="mt-20 text-sm text-muted-foreground"
        >
          © 2026 CampusGPT. AI-powered university assistant.
        </motion.p>
      </main>
    </div>
  );
}
