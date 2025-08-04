
'use server';

import { z } from 'zod';
import fs from 'fs/promises';
import path from 'path';
import { revalidatePath } from 'next/cache';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_FILE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];

const schema = z.object({
  slug: z.string().min(1, { message: 'Slug is required.' }).regex(/^[a-z0-9-]+$/, { message: 'Slug can only contain lowercase letters, numbers, and hyphens.' }),
  files: z.array(z.instanceof(File))
    .min(1, { message: 'Please select a folder with images.' })
    .refine(files => files.every(file => file.size <= MAX_FILE_SIZE), `Some files are larger than 5MB.`)
    .refine(files => files.every(file => ALLOWED_FILE_TYPES.includes(file.type)), 'Only JPG, PNG, GIF, and WEBP files are allowed.')
});

export type FormState = {
  success: boolean;
  message: string;
  url?: string;
  imagePaths?: string[];
  errors?: {
    slug?: string[];
    files?: string[];
  };
};

export async function createGalleryAction(
  prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const files = Array.from(formData.getAll('files')).filter(f => f instanceof File && f.size > 0) as File[];

  const validatedFields = schema.safeParse({
    slug: formData.get('slug'),
    files: files
  });

  if (!validatedFields.success) {
    const fieldErrors = validatedFields.error.flatten().fieldErrors;
    console.log("Validation Errors:", fieldErrors);
    return {
      success: false,
      message: 'Invalid input.',
      errors: {
        slug: fieldErrors.slug,
        files: fieldErrors.files || (fieldErrors as any).files?._errors
      },
    };
  }
  
  const { slug } = validatedFields.data;
  const dirPath = path.join(process.cwd(), 'public', slug);
  const imagePaths: string[] = [];

  try {
    // Check if directory exists, if so, error out to prevent overwriting
    try {
      await fs.access(dirPath);
      return {
        success: false,
        message: `A gallery with the slug "${slug}" already exists. Please choose a different slug.`,
      };
    } catch (error) {
        // Directory does not exist, which is what we want.
        await fs.mkdir(dirPath, { recursive: true });
    }

    // Write files to the new directory
    for (const file of files) {
      const buffer = Buffer.from(await file.arrayBuffer());
      const filePath = path.join(dirPath, file.name);
      await fs.writeFile(filePath, buffer);
      imagePaths.push(`/${slug}/${file.name}`);
    }

  } catch (error) {
    console.error("File operation failed:", error);
    return {
      success: false,
      message: `An unexpected error occurred while creating the gallery.`,
    };
  }
  
  // Revalidate the gallery path so the new images show up
  revalidatePath(`/${slug}`);
  revalidatePath('/galleries'); // Revalidate the overview page

  return {
    success: true,
    message: `Successfully created gallery page for slug: ${slug}`,
    url: `/${slug}`,
    imagePaths: imagePaths,
  };
}

export async function getImagesForSlug(slug: string): Promise<string[]> {
  try {
    const dirPath = path.join(process.cwd(), 'public', slug);
    const files = await fs.readdir(dirPath);
    const imageFiles = files.filter(file => 
      /\.(jpg|jpeg|png|gif|webp)$/i.test(file)
    );
    return imageFiles.map(file => `/${slug}/${file}`);
  } catch (error) {
    console.error(`Error reading directory for slug ${slug}:`, error);
    return [];
  }
}

export async function getAllGalleries(): Promise<string[]> {
  try {
    const publicDir = path.join(process.cwd(), 'public');
    const entries = await fs.readdir(publicDir, { withFileTypes: true });
    const directories = entries
      .filter(entry => entry.isDirectory())
      .map(entry => entry.name);
    return directories;
  } catch (error) {
    console.error('Error reading public directory:', error);
    return [];
  }
}

export async function deleteImageAction(imagePath: string): Promise<{ success: boolean; message: string }> {
  try {
    const filePath = path.join(process.cwd(), 'public', imagePath);
    await fs.unlink(filePath);
    revalidatePath(path.dirname(imagePath));
    return { success: true, message: 'Image deleted successfully.' };
  } catch (error) {
    console.error('Error deleting image:', error);
    return { success: false, message: 'Failed to delete image.' };
  }
}

export async function deleteGalleryAction(slug: string): Promise<{ success: boolean; message: string }> {
  try {
    const dirPath = path.join(process.cwd(), 'public', slug);
    await fs.rm(dirPath, { recursive: true, force: true });
    revalidatePath(`/${slug}`);
    revalidatePath('/galleries');
    return { success: true, message: 'Gallery deleted successfully.' };
  } catch (error) {
    console.error('Error deleting gallery:', error);
    return { success: false, message: 'Failed to delete gallery.' };
  }
}
