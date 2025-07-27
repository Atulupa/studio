'use server';

/**
 * @fileOverview Blog post generation flow.
 *
 * - generateBlogPost - A function that generates a blog post with relevant images and well-structured content.
 * - GenerateBlogPostInput - The input type for the generateBlogPost function.
 * - GenerateBlogPostOutput - The return type for the generateBlogPost function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateBlogPostInputSchema = z.object({
  topic: z.string().describe('The topic of the blog post.'),
});

export type GenerateBlogPostInput = z.infer<typeof GenerateBlogPostInputSchema>;

const GenerateBlogPostOutputSchema = z.object({
  title: z.string().describe('The title of the blog post.'),
  content: z.string().describe('The full content of the blog post, including HTML formatting.'),
  imageUrl: z.string().describe('A URL to a relevant image for the blog post.'),
  tldr: z.string().describe('A short, one-sentence summary of the blog post (Too Long; Didn\'t Read).'),
});

export type GenerateBlogPostOutput = z.infer<typeof GenerateBlogPostOutputSchema>;

export async function generateBlogPost(input: GenerateBlogPostInput): Promise<GenerateBlogPostOutput> {
  return generateBlogPostFlow(input);
}

const generateBlogPostPrompt = ai.definePrompt({
  name: 'generateBlogPostPrompt',
  input: {schema: GenerateBlogPostInputSchema},
  output: {schema: GenerateBlogPostOutputSchema},
  prompt: `You are an expert blogger. Generate a well-structured and engaging blog post on the following topic:

Topic: {{{topic}}}

Do not include an image URL in the output. The content should be well-formatted with HTML.
Also include a TLDR (Too Long; Didn't Read) which is a very short, one-sentence summary of the post.

Output the title, content, and tldr in JSON format. The imageUrl should be an empty string.`,
});

const generateBlogPostFlow = ai.defineFlow(
  {
    name: 'generateBlogPostFlow',
    inputSchema: GenerateBlogPostInputSchema,
    outputSchema: GenerateBlogPostOutputSchema,
  },
  async (input) => {
    const [imageGen, blogGen] = await Promise.all([
      ai.generate({
        model: 'googleai/gemini-2.0-flash-preview-image-generation',
        prompt: `A blog post image for the topic: ${input.topic}`,
        config: {
          responseModalities: ['TEXT', 'IMAGE'],
        },
      }),
      generateBlogPostPrompt(input),
    ]);

    const output = blogGen.output;
    if (!output) {
      throw new Error('No output from generateBlogPostPrompt');
    }
    output.imageUrl = imageGen.media.url;
    return output;
  }
);
