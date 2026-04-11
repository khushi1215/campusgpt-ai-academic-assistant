import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { Sparkles, Brain, BookOpen, ArrowRight } from "lucide-react";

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
          <span>The future of academic learning</span>
        </motion.div>

        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-5xl lg:text-7xl font-heading font-bold tracking-tight text-foreground max-w-4xl leading-tight mb-6"
        >
          Your intelligent study space, redefined.
        </motion.h1>

        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="text-xl text-muted-foreground max-w-2xl mb-10"
        >
          CampusGPT combines beautiful design with powerful AI to help you summarize notes, plan your career, and manage your courses seamlessly.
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
          className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-8 w-full"
        >
          <div className="glass-card p-8 rounded-3xl text-left hover:-translate-y-2 transition-transform duration-300">
            <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary mb-6">
              <Brain className="h-6 w-6" />
            </div>
            <h3 className="text-xl font-semibold mb-3">AI Summarizer</h3>
            <p className="text-muted-foreground">Turn long lectures into concise bullet points in seconds with our advanced natural language processing.</p>
          </div>
          <div className="glass-card p-8 rounded-3xl text-left hover:-translate-y-2 transition-transform duration-300">
            <div className="h-12 w-12 rounded-2xl bg-secondary/20 flex items-center justify-center text-blue-500 mb-6">
              <BookOpen className="h-6 w-6" />
            </div>
            <h3 className="text-xl font-semibold mb-3">Course Management</h3>
            <p className="text-muted-foreground">Track your CGPA, attendance, and upcoming classes in a beautifully minimal dashboard.</p>
          </div>
          <div className="glass-card p-8 rounded-3xl text-left hover:-translate-y-2 transition-transform duration-300">
            <div className="h-12 w-12 rounded-2xl bg-accent/50 flex items-center justify-center text-purple-500 mb-6">
              <Sparkles className="h-6 w-6" />
            </div>
            <h3 className="text-xl font-semibold mb-3">Smart Guidance</h3>
            <p className="text-muted-foreground">Get personalized academic advice and career pathways tailored to your unique interests.</p>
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
