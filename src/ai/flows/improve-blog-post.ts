'use server';

/**
 * @fileOverview An AI agent to improve a blog post based on user feedback.
 *
 * - improveBlogPost - A function that handles the blog post improvement process.
 * - ImproveBlogPostInput - The input type for the improveBlogPost function.
 * - ImproveBlogPostOutput - The return type for the improveBlogPost function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ImproveBlogPostInputSchema = z.object({
  blogPost: z.string().describe('The current blog post content.'),
  feedback: z.string().describe('The user feedback to improve the blog post.'),
});
export type ImproveBlogPostInput = z.infer<typeof ImproveBlogPostInputSchema>;

const ImproveBlogPostOutputSchema = z.object({
  improvedBlogPost: z.string().describe('The improved blog post content.'),
});
export type ImproveBlogPostOutput = z.infer<typeof ImproveBlogPostOutputSchema>;

export async function improveBlogPost(input: ImproveBlogPostInput): Promise<ImproveBlogPostOutput> {
  return improveBlogPostFlow(input);
}

const prompt = ai.definePrompt({
  name: 'improveBlogPostPrompt',
  input: {schema: ImproveBlogPostInputSchema},
  output: {schema: ImproveBlogPostOutputSchema},
  prompt: `You are an expert blog post writer. You will improve the given blog post based on the user feedback.

Original Blog Post: {{{blogPost}}}

User Feedback: {{{feedback}}}

Improved Blog Post:`,
});

const improveBlogPostFlow = ai.defineFlow(
  {
    name: 'improveBlogPostFlow',
    inputSchema: ImproveBlogPostInputSchema,
    outputSchema: ImproveBlogPostOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
