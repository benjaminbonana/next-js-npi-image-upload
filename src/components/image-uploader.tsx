
"use client";

import React, { useState, useRef, useEffect, type ChangeEvent } from "react";
import { useActionState } from "react";
import { Loader2, Copy, Check, Link2, FolderUp, X, Folder, Image as ImageIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { createGalleryAction, type FormState } from "@/app/actions";
import { ScrollArea } from "@/components/ui/scroll-area";

export function UploaderWrapper() {
  const [isClient, setIsClient] = useState(false);
  const [key, setKey] = useState(0);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const handleReset = () => {
    setKey(prevKey => prevKey + 1);
  };
  
  if (!isClient) {
    return (
        <Card className="w-full max-w-lg">
            <CardHeader>
                <CardTitle>Bulk Image Uploader</CardTitle>
                <CardDescription>Select a folder of images and a URL slug to create your gallery.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                 <div className="space-y-2">
                    <Label htmlFor="folder">Folder</Label>
                    <Button variant="outline" className="w-full justify-start font-normal" disabled>
                        <FolderUp className="mr-2" />
                        <span>Select a folder</span>
                    </Button>
                </div>
                <div className="space-y-2">
                    <Label htmlFor="slug">URL Slug</Label>
                    <Input id="slug" placeholder="e.g., my-awesome-vacation" disabled />
                </div>
                <Button type="submit" className="w-full" disabled>
                    <Link2 className="mr-2 h-4 w-4" />
                    Create Gallery Page
                </Button>
            </CardContent>
        </Card>
    );
  }

  return <ImageUploader key={key} onReset={handleReset} />;
}


const initialState: FormState = {
  success: false,
  message: "",
};

function SubmitButton({ pending, hasFiles }: { pending: boolean; hasFiles: boolean }) {
  const disabled = pending || !hasFiles;
  return (
    <Button type="submit" className="w-full" disabled={disabled}>
      {pending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Uploading...
        </>
      ) : (
        <>
          <FolderUp className="mr-2 h-4 w-4" />
          Upload & Create Gallery
        </>
      )}
    </Button>
  );
}

function ImageUploader({ onReset }: { onReset: () => void }) {
  const [state, formAction, isPending] = useActionState(createGalleryAction, initialState);
  const [files, setFiles] = useState<FileList | null>(null);
  const [isCopied, setIsCopied] = useState(false);
  const [baseUrl, setBaseUrl] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  
  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    setFiles(e.target.files);
  };

  const handleRemoveFiles = () => {
    setFiles(null);
    if (fileInputRef.current) {
        fileInputRef.current.value = '';
    }
  }

  useEffect(() => {
    setBaseUrl(window.location.origin);
  }, []);

  useEffect(() => {
    if (!state.message) return;
    
    if (state.success) {
      // Success is handled by the success card
    } else {
      toast({
        variant: "destructive",
        title: "Upload Failed",
        description: state.message || (state.errors?.files ? state.errors.files[0] : 'An unexpected error occurred.'),
      });
    }
  }, [state, toast]);
  
  const handleCopy = () => {
    if (state.url) {
      const fullUrl = `${baseUrl}${state.url}`;
      navigator.clipboard.writeText(fullUrl);
      setIsCopied(true);
      toast({ title: 'URL Copied to clipboard!' });
      setTimeout(() => setIsCopied(false), 2000);
    }
  };
  
  if (state.success && state.url) {
    const fullUrl = `${baseUrl}${state.url}`;
    const totalImages = state.imagePaths?.length || 0;
    return (
      <Card className="w-full max-w-lg animate-in fade-in-50">
        <CardHeader className="items-center text-center">
            <div className="p-3 rounded-full bg-primary/10 mb-2">
                <Check className="h-8 w-8 text-primary" />
            </div>
          <CardTitle>Gallery Page Ready!</CardTitle>
          <CardDescription>
            Successfully uploaded {totalImages} image{totalImages !== 1 ? 's' : ''} to your new gallery page.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="gallery-url">Your new gallery URL</Label>
            <div className="flex items-center space-x-2 rounded-md border bg-muted p-2">
              <a href={fullUrl} target="_blank" rel="noopener noreferrer" id="gallery-url" className="flex-grow truncate text-sm text-primary underline-offset-2 hover:underline">
                {fullUrl}
              </a>
              <Button variant="ghost" size="icon" onClick={handleCopy} aria-label="Copy URL">
                {isCopied ? <Check className="h-4 w-4 text-accent" /> : <Copy className="h-4 w-4" />}
              </Button>
            </div>
          </div>
          {state.imagePaths && state.imagePaths.length > 0 && (
            <div className="space-y-2">
                <h4 className="text-sm font-medium text-center">Uploaded Images:</h4>
                <ScrollArea className="h-32 w-full rounded-md border">
                    <div className="p-4 text-sm">
                    {state.imagePaths.map((path) => (
                        <div key={path} className="flex items-center gap-2 mb-2 last:mb-0">
                            <ImageIcon className="h-4 w-4 text-muted-foreground" />
                            <span className="font-mono text-xs truncate">{path.split('/').pop()}</span>
                        </div>
                    ))}
                    </div>
                </ScrollArea>
            </div>
          )}
          <Button onClick={onReset} className="w-full" variant="outline">Create Another</Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>Bulk Image Uploader</CardTitle>
        <CardDescription>Select a folder of images and a URL slug to create your gallery.</CardDescription>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="space-y-6">
           <div className="space-y-2">
             <Label htmlFor="folder">Folder</Label>
             <Input 
                id="folder"
                name="files"
                type="file" 
                ref={fileInputRef}
                webkitdirectory="true" 
                multiple
                className="hidden"
                onChange={handleFileChange}
                aria-invalid={!!state.errors?.files}
                aria-describedby="files-error"
             />
             {files && files.length > 0 ? (
                <div className="flex items-center justify-between rounded-md border border-input p-2">
                    <div className="flex items-center gap-2">
                        <Folder className="text-muted-foreground" />
                        <span className="text-sm font-medium">{files.length} image{files.length > 1 ? 's' : ''} selected</span>
                    </div>
                    <Button variant="ghost" size="icon" onClick={handleRemoveFiles}>
                        <X className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                    </Button>
                </div>
             ) : (
                <Button variant="outline" className="w-full justify-start font-normal" onClick={() => fileInputRef.current?.click()}>
                    <FolderUp className="mr-2" />
                    <span>Select a folder</span>
                </Button>
             )}
            {state.errors?.files && (
              <p id="files-error" className="text-sm text-destructive">{state.errors.files[0]}</p>
            )}
           </div>
          <div className="space-y-2">
            <Label htmlFor="slug">URL Slug</Label>
            <Input 
              id="slug"
              name="slug"
              placeholder="e.g., my-awesome-vacation" 
              required
              aria-invalid={!!state.errors?.slug}
              aria-describedby="slug-error"
              className={state.errors?.slug ? 'border-destructive' : ''}
              onChange={(e) => { e.target.value = e.target.value.replace(/[^a-z0-9-]/g, '').toLowerCase() }}
            />
            {state.errors?.slug && (
              <p id="slug-error" className="text-sm text-destructive">{state.errors.slug[0]}</p>
            )}
          </div>
          <SubmitButton pending={isPending} hasFiles={!!files && files.length > 0} />
        </form>
      </CardContent>
    </Card>
  );
}
