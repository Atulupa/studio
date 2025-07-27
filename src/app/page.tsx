
'use client';

import { useActionState, useEffect, useRef, useState, useTransition } from 'react';
import Image from 'next/image';
import { PenTool, Sparkles } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { generateBlogPostAction, type GenerateBlogPostOutput } from '@/app/actions';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LoadingAnimation } from '@/components/loading-animation';

const initialState: {
  data: GenerateBlogPostOutput | null;
  error: string | null;
} = { data: null, error: null };

export default function Home() {
  const [state, formAction] = useActionState(generateBlogPostAction, initialState);
  const [blogPost, setBlogPost] = useState<GenerateBlogPostOutput | null>(null);
  const [isPending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (state.error) {
      toast({
        variant: 'destructive',
        title: 'Oops! Something went wrong.',
        description: state.error,
      });
    }
    if (state.data) {
      setBlogPost(state.data);
      formRef.current?.reset();
    }
  }, [state, toast]);

  const handleFormAction = (formData: FormData) => {
    startTransition(() => {
      formAction(formData);
    });
  };
  
  const handleReset = () => {
    setBlogPost(null);
    formRef.current?.reset();
    // Reset form state if needed, though starting fresh is often fine
  };

  const showPromptForm = !blogPost && !isPending;
  const showLoading = isPending;
  const showBlogPost = blogPost && !isPending;

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <header className="py-8 border-b">
        <div className="container mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-headline font-bold text-primary flex items-center justify-center gap-3">
            <PenTool className="w-10 h-10" />
            Gemini Blogger
          </h1>
          <p className="mt-2 text-lg text-muted-foreground">
            Your AI-powered content creation assistant.
          </p>
        </div>
      </header>

      <main className="flex-grow container mx-auto px-4 py-12 flex items-start justify-center">
        <div className="w-full max-w-4xl transition-all duration-500">
          {showPromptForm && (
            <Card className="shadow-lg animate-in fade-in-0 zoom-in-95">
              <CardHeader>
                <CardTitle className="font-headline text-2xl">Create a New Blog Post</CardTitle>
                <CardDescription>
                  What topic should the AI write about? Enter a prompt below and watch the magic happen.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form ref={formRef} action={handleFormAction} className="space-y-4">
                  <div className="space-y-2">
                    <Input
                      name="topic"
                      placeholder="e.g., 'The Future of Renewable Energy'"
                      className="text-base h-12"
                      required
                      minLength={10}
                    />
                  </div>
                  <div className="flex justify-end">
                    <Button type="submit" size="lg" disabled={isPending}>
                       <Sparkles className="mr-2 h-4 w-4" />
                       Generate Post
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}

          {showLoading && <LoadingAnimation />}

          {showBlogPost && (
            <article className="space-y-8 animate-in fade-in-0">
              <div className="space-y-4 text-center">
                <h1 className="text-3xl md:text-5xl font-bold font-headline text-primary">{blogPost.title}</h1>
              </div>
              <div className="relative aspect-video w-full overflow-hidden rounded-lg shadow-xl border">
                <Image
                  src={blogPost.imageUrl}
                  alt={blogPost.title}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  className="object-cover"
                  data-ai-hint="blog post"
                  priority
                />
              </div>
              <div
                className="prose dark:prose-invert max-w-none"
                dangerouslySetInnerHTML={{ __html: blogPost.content }}
              ></div>
               <div className="py-8">
                <Card className="bg-muted border-accent">
                  <CardHeader>
                    <CardTitle className="font-headline text-lg">TL;DR</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">{blogPost.tldr}</p>
                  </CardContent>
                </Card>
              </div>
               <div className="text-center pt-8 border-t">
                <Button onClick={handleReset} variant="outline" size="lg">Create Another Post</Button>
              </div>
            </article>
          )}
        </div>
      </main>
      <footer className="py-4 border-t">
          <div className="container text-center text-sm text-muted-foreground">
              Powered by Gemini.
          </div>
      </footer>
    </div>
  );
}
