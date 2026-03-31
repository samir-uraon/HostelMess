import { Layout } from "@/components/layout";
import { useGetNotifications, getGetNotificationsQueryKey } from "@workspace/api-client-react";
import { format } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { FileText, Download, BellRing, CalendarDays } from "lucide-react";
import { motion } from "framer-motion";

export default function Notifications() {
  const { data: notifications, isLoading } = useGetNotifications(undefined, {
    query: { queryKey: getGetNotificationsQueryKey() }
  });

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="flex items-center gap-3 mb-8">
          <div className="bg-primary/10 p-3 rounded-full">
            <BellRing className="w-8 h-8 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Notice Board</h1>
            <p className="text-muted-foreground mt-1">Official announcements from the hostel administration</p>
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => <Skeleton key={i} className="h-32 w-full rounded-xl" />)}
          </div>
        ) : notifications && notifications.length > 0 ? (
          <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-border before:to-transparent">
            {notifications.sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map((notice, i) => (
              <motion.div 
                key={notice.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active"
              >
                {/* Timeline dot */}
                <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-background bg-primary text-primary-foreground shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10">
                  <CalendarDays className="w-4 h-4" />
                </div>
                
                <Card className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] hover:shadow-md transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-start gap-2 mb-1">
                      <Badge variant="outline" className="text-xs bg-muted/50">
                        {format(new Date(notice.createdAt), 'MMM d, yyyy • h:mm a')}
                      </Badge>
                      {i === 0 && <Badge className="bg-secondary text-secondary-foreground hover:bg-secondary/90">New</Badge>}
                    </div>
                    <CardTitle className="text-lg leading-tight">{notice.title}</CardTitle>
                  </CardHeader>
                  {notice.content && (
                    <CardContent className="pb-4">
                      <p className="text-muted-foreground whitespace-pre-wrap text-sm leading-relaxed">{notice.content}</p>
                    </CardContent>
                  )}
                  {notice.fileUrl && (
                    <CardFooter className="bg-muted/30 py-3 mt-auto">
                      <Button variant="outline" size="sm" className="w-full gap-2" asChild>
                        <a href={notice.fileUrl} target="_blank" rel="noopener noreferrer">
                          {notice.fileType?.includes('image') ? <FileText className="w-4 h-4" /> : <Download className="w-4 h-4" />}
                          {notice.fileType?.includes('image') ? 'View Attachment' : 'Download File'}
                        </a>
                      </Button>
                    </CardFooter>
                  )}
                </Card>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-muted/20 rounded-2xl border border-dashed border-border/50">
            <BellRing className="w-12 h-12 text-muted-foreground/50 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-1">No announcements</h3>
            <p className="text-muted-foreground">The notice board is currently empty.</p>
          </div>
        )}
      </div>
    </Layout>
  );
}
