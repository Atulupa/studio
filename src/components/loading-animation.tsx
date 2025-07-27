export function LoadingAnimation() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 text-center p-8">
      <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-primary" />
      <h2 className="text-xl font-headline text-primary">Generating your masterpiece...</h2>
      <p className="text-muted-foreground max-w-sm">
        Our AI is warming up its creative circuits. This can take a few moments.
      </p>
    </div>
  );
}
