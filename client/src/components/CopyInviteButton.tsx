import { Button } from '@/components/ui/button';
import { toast } from '@/hooks/use-toast';
import { getInviteLink } from '@/utils/session';
import { Check, Copy } from 'lucide-react';
import { useState } from 'react';

interface CopyInviteButtonProps {
  roomCode: string;
}

export function CopyInviteButton({ roomCode }: CopyInviteButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const link = getInviteLink(roomCode);
    await navigator.clipboard.writeText(link);
    setCopied(true);
    toast({ title: 'Invite link copied!', description: link });
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Button variant="secondary" onClick={handleCopy} className="w-full sm:w-auto">
      {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
      Copy Invite Link
    </Button>
  );
}
