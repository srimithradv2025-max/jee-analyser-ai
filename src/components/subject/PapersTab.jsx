import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { FileText, Download, ExternalLink, Calendar, Upload, Loader2, Lock } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { toast } from 'sonner';

export default function PapersTab({ subject }) {
  const [yearFilter, setYearFilter] = useState('all');
  const [sessionFilter, setSessionFilter] = useState('all');
  const [showUpload, setShowUpload] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [newPaper, setNewPaper] = useState({ title: '', year: new Date().getFullYear(), session: 'JEE Main', shift: 'Shift 1' });
  const queryClient = useQueryClient();

  const { data: papers = [], isLoading, refetch } = useQuery({
    queryKey: ['papers', subject],
    queryFn: () => base44.entities.Paper.filter({ subject }, '-year'),
  });

  const years = [...new Set(papers.map(p => p.year))].sort((a, b) => b - a);

  const filtered = papers.filter(p => {
    if (yearFilter !== 'all' && p.year !== Number(yearFilter)) return false;
    if (sessionFilter !== 'all' && p.session !== sessionFilter) return false;
    return true;
  });

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file || !newPaper.title) return;
    setUploading(true);
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    await base44.entities.Paper.create({ ...newPaper, subject, file_url });
    setUploading(false);
    setShowUpload(false);
    setNewPaper({ title: '', year: new Date().getFullYear(), session: 'JEE Main', shift: 'Shift 1' });
    refetch();
    toast.success('Paper added successfully!');
  };

  const subjectLabel = subject.charAt(0).toUpperCase() + subject.slice(1);

  return (
    <div>
      {/* Filters row */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <Select value={yearFilter} onValueChange={setYearFilter}>
          <SelectTrigger className="w-36">
            <SelectValue placeholder="All Years" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Years</SelectItem>
            {years.map(y => (
              <SelectItem key={y} value={String(y)}>{y}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={sessionFilter} onValueChange={setSessionFilter}>
          <SelectTrigger className="w-44">
            <SelectValue placeholder="All Sessions" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Sessions</SelectItem>
            <SelectItem value="JEE Main">JEE Main</SelectItem>
            <SelectItem value="JEE Advanced">JEE Advanced</SelectItem>
          </SelectContent>
        </Select>

        {/* Admin-only upload, tucked to the right */}
        <div className="ml-auto">
          <Dialog open={showUpload} onOpenChange={setShowUpload}>
            <DialogTrigger asChild>
              <Button size="sm" variant="outline" className="gap-1.5 text-xs text-muted-foreground">
                <Lock className="w-3 h-3" />
                Admin: Add Paper
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Previous Year Paper</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-2">
                <div>
                  <Label>Title</Label>
                  <Input
                    placeholder="e.g. JEE Main 2024 Shift 1"
                    value={newPaper.title}
                    onChange={e => setNewPaper({ ...newPaper, title: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>Year</Label>
                    <Input
                      type="number"
                      value={newPaper.year}
                      onChange={e => setNewPaper({ ...newPaper, year: Number(e.target.value) })}
                    />
                  </div>
                  <div>
                    <Label>Session</Label>
                    <Select value={newPaper.session} onValueChange={v => setNewPaper({ ...newPaper, session: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="JEE Main">JEE Main</SelectItem>
                        <SelectItem value="JEE Advanced">JEE Advanced</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div>
                  <Label>Shift</Label>
                  <Input
                    placeholder="e.g. Shift 1"
                    value={newPaper.shift}
                    onChange={e => setNewPaper({ ...newPaper, shift: e.target.value })}
                  />
                </div>
                <div>
                  <Label>Upload PDF</Label>
                  <Input
                    type="file"
                    accept=".pdf"
                    onChange={handleFileUpload}
                    disabled={uploading || !newPaper.title}
                    className="mt-1"
                  />
                  {uploading && (
                    <p className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                      <Loader2 className="w-3.5 h-3.5 animate-spin" /> Uploading PDF…
                    </p>
                  )}
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Papers grid */}
      {isLoading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16">
          <FileText className="w-12 h-12 mx-auto text-muted-foreground/40 mb-3" />
          <p className="text-muted-foreground font-medium">No papers available yet</p>
          <p className="text-xs text-muted-foreground/60 mt-1">
            Papers will appear here once added by an admin.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map(paper => (
            <Card
              key={paper.id}
              className="p-5 hover:shadow-lg transition-all group border hover:border-primary/20"
            >
              {/* Icon + meta */}
              <div className="flex items-start gap-3 mb-4">
                <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 group-hover:bg-primary/20 transition-colors">
                  <FileText className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-sm leading-snug">{paper.title}</h3>
                  <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                    <Badge variant="secondary" className="text-xs gap-1">
                      <Calendar className="w-3 h-3" />
                      {paper.year}
                    </Badge>
                    {paper.session && (
                      <Badge variant="outline" className="text-xs">{paper.session}</Badge>
                    )}
                    {paper.shift && (
                      <Badge variant="outline" className="text-xs">{paper.shift}</Badge>
                    )}
                  </div>
                </div>
              </div>

              {/* Action buttons */}
              {paper.file_url ? (
                <div className="flex gap-2">
                  <Button size="sm" className="flex-1 gap-1.5 text-xs" asChild>
                    <a href={paper.file_url} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="w-3.5 h-3.5" />
                      Open Paper
                    </a>
                  </Button>
                  <Button size="sm" variant="outline" className="gap-1.5 text-xs px-3" asChild>
                    <a href={paper.file_url} download>
                      <Download className="w-3.5 h-3.5" />
                    </a>
                  </Button>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/50 rounded-lg px-3 py-2">
                  <FileText className="w-3.5 h-3.5" />
                  PDF not uploaded yet
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}