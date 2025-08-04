
'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { getImagesForSlug, deleteImageAction, deleteGalleryAction } from '@/app/actions';
import { notFound, useRouter } from 'next/navigation';
import { Copy, Check, Trash2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { DeleteDialog } from '@/components/delete-dialog';

interface GalleryPageProps {
  params: {
    slug: string;
  };
}

function GalleryHeader({ slug }: { slug: string }) {
    const [isCopied, setIsCopied] = useState(false);
    const [baseUrl, setBaseUrl] = useState('');
    const { toast } = useToast();
    const router = useRouter();

    useEffect(() => {
        setBaseUrl(window.location.origin);
    }, []);

    const fullUrl = `${baseUrl}/${slug}`;

    const handleCopy = () => {
        navigator.clipboard.writeText(fullUrl);
        setIsCopied(true);
        toast({ title: 'URL Copied to clipboard!' });
        setTimeout(() => setIsCopied(false), 2000);
    };
    
    const handleDeleteGallery = async () => {
        const result = await deleteGalleryAction(slug);
        if (result.success) {
            toast({ title: 'Gallery Deleted', description: result.message });
            router.push('/galleries');
        } else {
            toast({ variant: 'destructive', title: 'Error', description: result.message });
        }
    };

    return (
        <header className="sticky top-0 z-10 flex h-auto min-h-16 flex-col items-start justify-center gap-2 border-b bg-background/80 px-4 py-2 backdrop-blur-sm sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div className="flex-grow">
                <h1 className="text-xl font-bold">Gallery</h1>
                <p className="text-sm text-muted-foreground">
                    Viewing gallery for slug: <span className="font-mono text-primary bg-primary/10 py-0.5 px-1.5 rounded-md">{slug}</span>
                </p>
            </div>
            <div className="flex w-full items-center gap-2 sm:w-auto">
                 <div className="flex flex-grow items-center space-x-2 rounded-md border bg-muted/50 p-2 text-sm">
                    <Link href={fullUrl} className="text-primary underline-offset-2 hover:underline truncate">{fullUrl}</Link>
                    <Button variant="ghost" size="icon" onClick={handleCopy} aria-label="Copy URL">
                        {isCopied ? <Check className="h-4 w-4 text-accent" /> : <Copy className="h-4 w-4" />}
                    </Button>
                </div>
                <DeleteDialog
                    title="Delete Gallery?"
                    description="This will permanently delete the entire gallery and all its images. This action cannot be undone."
                    onConfirm={handleDeleteGallery}
                >
                    <Button variant="destructive" size="icon" aria-label="Delete gallery">
                        <Trash2 className="h-4 w-4" />
                    </Button>
                </DeleteDialog>
                <Button asChild>
                    <Link href="/">Create Another</Link>
                </Button>
            </div>
      </header>
    )
}


export default function GalleryPage({ params }: GalleryPageProps) {
  const { slug } = params;
  const [imagePaths, setImagePaths] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const fetchImages = async () => {
      setIsLoading(true);
      const paths = await getImagesForSlug(slug);
      setImagePaths(paths);
      setIsLoading(false);
  }

  useEffect(() => {
    fetchImages();
  }, [slug]);

  const handleDeleteImage = async (imagePath: string) => {
    const result = await deleteImageAction(imagePath);
    if (result.success) {
      toast({ title: 'Image Deleted', description: result.message });
      // Refetch images to update the gallery
      fetchImages();
    } else {
      toast({ variant: 'destructive', title: 'Error', description: result.message });
    }
  };


  if (isLoading) {
    return (
        <main className="flex min-h-screen w-full flex-col bg-background">
            <GalleryHeader slug={slug} />
            <div className="flex-1 p-4 sm:p-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                    {Array.from({ length: 10 }).map((_, i) => (
                        <div key={i} className="flex flex-col gap-2">
                             <div className="relative aspect-square animate-pulse rounded-lg bg-muted"></div>
                             <div className="h-4 w-2/3 animate-pulse self-center rounded-md bg-muted"></div>
                        </div>
                    ))}
                </div>
            </div>
        </main>
    )
  }

  return (
    <main className="flex min-h-screen w-full flex-col bg-background">
        <GalleryHeader slug={slug} />
      <div className="flex-1 p-4 sm:p-6">
        {imagePaths.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {imagePaths.map((path) => (
              <div key={path} className="group relative flex flex-col gap-2">
                <div className="absolute top-2 right-2 z-10 opacity-0 transition-opacity group-hover:opacity-100">
                    <DeleteDialog 
                        title="Delete Image?" 
                        description="This will permanently delete the image. This action cannot be undone."
                        onConfirm={() => handleDeleteImage(path)}
                    >
                        <Button variant="destructive" size="icon" aria-label="Delete image">
                            <Trash2 className="h-4 w-4" />
                        </Button>
                    </DeleteDialog>
                </div>
                <div className="relative aspect-square overflow-hidden rounded-lg border shadow-sm">
                  <Image
                    src={path}
                    alt={`Image for gallery ${slug}`}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, (max-width: 1280px) 25vw, 20vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                    data-ai-hint="gallery image"
                  />
                </div>
                <p className="text-center text-sm text-muted-foreground truncate font-mono" title={path.split('/').pop()}>
                  {path.split('/').pop()}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/30 py-24 text-center">
            <h2 className="text-2xl font-semibold tracking-tight">No Images Found</h2>
            <p className="mt-2 text-muted-foreground">
              Could not find any images in the <span className="font-mono text-primary bg-primary/10 py-0.5 px-1.5 rounded-md">public/{slug}</span> directory.
            </p>
             <Button asChild variant="outline" className="mt-4">
                <Link href="/">Go Back</Link>
            </Button>
          </div>
        )}
      </div>
    </main>
  );
}
