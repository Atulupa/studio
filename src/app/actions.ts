
'use server';

import {
  generateBlogPost as generateBlogPostFlow,
  type GenerateBlogPostOutput as TGenerateBlogPostOutput,
} from '@/ai/flows/generate-blog-post';
import { z } from 'zod';

export type GenerateBlogPostOutput = TGenerateBlogPostOutput;

const formSchema = z.object({
  topic: z.string().min(10, {
    message: 'Please provide a more detailed topic (at least 10 characters).',
  }),
});

type State = {
  data: GenerateBlogPostOutput | null;
  error: string | null;
};

export async function generateBlogPostAction(
  prevState: State,
  formData: FormData
): Promise<State> {
  const validatedFields = formSchema.safeParse({
    topic: formData.get('topic'),
  });

  if (!validatedFields.success) {
    return {
      data: null,
      error: validatedFields.error.flatten().fieldErrors.topic?.join(', ') || 'Invalid input.',
    };
  }

  try {
    const blogPost = await generateBlogPostFlow({ topic: validatedFields.data.topic });
    // This is a temporary workaround for the image URL.
    // The AI sometimes returns a placeholder without the protocol.
    if (blogPost.imageUrl.startsWith('//')) {
      blogPost.imageUrl = 'https:' + blogPost.imageUrl;
    } else if (!blogPost.imageUrl.startsWith('http')) {
      // Fallback for completely invalid URLs
      blogPost.imageUrl = 'https://placehold.co/1280x720.png';
    }
    
    return { data: blogPost, error: null };
  } catch (e) {
    console.error(e);
    return { data: null, error: 'Failed to generate blog post. The AI model may be unavailable. Please try again later.' };
  }
}
