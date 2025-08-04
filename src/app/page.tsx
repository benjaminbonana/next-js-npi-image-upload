import { UploaderWrapper } from '@/components/image-uploader';
import { Button } from '@/components/ui/button';
import { FolderKanban } from 'lucide-react';
import Link from 'next/link';

export default function Home() {
  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-4 antialiased">
      <div className="absolute top-4 right-4">
        <Button asChild variant="outline">
          <Link href="/galleries">
            <FolderKanban className="mr-2" />
            View All Galleries
          </Link>
        </Button>
      </div>
      <UploaderWrapper />
    </main>
  );
}
