
'use client';

import { getAllGalleries, deleteGalleryAction } from '@/app/actions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Folder, Home, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { DeleteDialog } from '@/components/delete-dialog';

export default function GalleriesPage() {
  const [galleries, setGalleries] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const fetchGalleries = async () => {
    setIsLoading(true);
    const galleryList = await getAllGalleries();
    setGalleries(galleryList);
    setIsLoading(false);
  };

  useEffect(() => {
    fetchGalleries();
  }, []);

  const handleDeleteGallery = async (slug: string) => {
    const result = await deleteGalleryAction(slug);
    if (result.success) {
        toast({ title: 'Gallery Deleted', description: result.message });
        fetchGalleries();
    } else {
        toast({ variant: 'destructive', title: 'Error', description: result.message });
    }
  };


  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-4 antialiased">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle>All Galleries</CardTitle>
          <CardDescription>Here are all the galleries you have created.</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
             <div className="h-72 w-full flex items-center justify-center">
                <p>Loading galleries...</p>
             </div>
          ) : galleries.length > 0 ? (
            <ScrollArea className="h-72 w-full rounded-md border">
              <div className="p-4">
                <ul>
                  {galleries.map(slug => (
                    <li key={slug} className="group flex items-center justify-between mb-2 last:mb-0">
                      <Link href={`/${slug}`} className="flex-grow">
                        <Button variant="ghost" className="w-full justify-start">
                          <Folder className="mr-2 text-primary" />
                          <span className="font-mono">{slug}</span>
                        </Button>
                      </Link>
                      <DeleteDialog
                        title="Delete Gallery?"
                        description={`This will permanently delete the "${slug}" gallery and all its images. This action cannot be undone.`}
                        onConfirm={() => handleDeleteGallery(slug)}
                      >
                        <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </DeleteDialog>
                    </li>
                  ))}
                </ul>
              </div>
            </ScrollArea>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/30 py-12 text-center">
              <h3 className="text-lg font-semibold">No Galleries Found</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Create your first gallery to see it listed here.
              </p>
            </div>
          )}
           <Button asChild variant="outline" className="w-full mt-6">
                <Link href="/">
                    <Home className="mr-2" />
                    Back to Uploader
                </Link>
            </Button>
        </CardContent>
      </Card>
    </main>
  );
}
