'use client';

import { lazy, Suspense, useState } from 'react';
import { ChatInterface } from '@/components/chat/chat-interface';
import { EvidenceDashboard } from '@/components/evidence/evidence-dashboard';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const MarkdownPreview = lazy(() =>
  import('@/components/markdown/markdown-preview').then((mod) => ({
    default: mod.MarkdownPreview,
  })),
);

export const AppShell = ({ userId }: { userId: string }) => {
  const [activeTab, setActiveTab] = useState('chat');

  return (
    <Tabs
      value={activeTab}
      onValueChange={setActiveTab}
      className="flex h-full min-h-0 flex-1 flex-col overflow-hidden"
    >
      <div className="border-border bg-background z-10 shrink-0 border-b px-4">
        <TabsList className="w-full justify-start overflow-x-auto border-b-0">
          <TabsTrigger value="chat">Chat</TabsTrigger>
          <TabsTrigger value="evidence">Evidence</TabsTrigger>
          <TabsTrigger value="markdown">appraisal.md</TabsTrigger>
        </TabsList>
      </div>

      <TabsContent
        value="chat"
        forceMount
        className="min-h-0 flex-1 overflow-hidden data-[state=inactive]:hidden"
      >
        <ChatInterface />
      </TabsContent>
      <TabsContent value="evidence" className="min-h-0 flex-1 overflow-y-auto">
        <EvidenceDashboard userId={userId} isActive={activeTab === 'evidence'} />
      </TabsContent>
      <TabsContent value="markdown" className="min-h-0 flex-1 overflow-y-auto">
        <Suspense
          fallback={
            <div className="text-muted flex h-full items-center justify-center text-sm">
              Loading markdown…
            </div>
          }
        >
          {activeTab === 'markdown' ? <MarkdownPreview /> : null}
        </Suspense>
      </TabsContent>
    </Tabs>
  );
};
