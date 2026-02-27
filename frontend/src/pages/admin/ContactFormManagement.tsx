import { useEffect, useState, useCallback } from 'react';
import { Mail, Search, Filter, Reply, Trash2, Check, X } from 'lucide-react';
import {
  getAdminContactForms,
  getAdminContactForm,
  replyToContactForm,
  deleteContactForm,
  ApiError,
} from '../../lib/api';
import { formatTimestampForUi } from '../../lib/dateTime';
import type { ContactForm, ContactFormDetail } from '../../lib/api';
import LoadingState from '../../components/LoadingState';
import ErrorApology from '../../components/ErrorApology';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../../components/ui/dialog';
import { Button } from '../../components/ui/button';
import { Textarea } from '../../components/ui/textarea';
import { Label } from '../../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';

interface ReplyModalProps {
  form: ContactForm | null;
  open: boolean;
  onClose: () => void;
  onReply: () => void;
}

function ReplyModal({ form, open, onClose, onReply }: ReplyModalProps) {
  const [details, setDetails] = useState<ContactFormDetail | null>(null);
  const [replyMessage, setReplyMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitNotice, setSubmitNotice] = useState<string | null>(null);

  useEffect(() => {
    if (form && open) {
      setLoading(true);
      setSubmitError(null);
      setSubmitNotice(null);
      getAdminContactForm(form.id)
        .then((data) => {
          setDetails(data.submission);
        })
        .catch((err) => {
          if (err instanceof ApiError) {
            setSubmitError(err.message);
          } else {
            setSubmitError('Failed to load submission details.');
          }
          setDetails(null);
        })
        .finally(() => setLoading(false));
    } else if (!open) {
      setReplyMessage('');
      setSubmitError(null);
      setSubmitNotice(null);
    }
  }, [form, open]);

  const handleSendReply = async () => {
    if (!form || !replyMessage.trim()) return;
    setSending(true);
    setSubmitError(null);
    setSubmitNotice(null);
    try {
      const response = await replyToContactForm(form.id, replyMessage.trim());
      setReplyMessage('');
      if (response.warning) {
        setSubmitNotice(response.warning);
        onReply();
        return;
      }
      onReply();
      onClose();
    } catch (err) {
      if (err instanceof ApiError) {
        setSubmitError(err.message);
      } else {
        setSubmitError('Failed to send reply. Please try again.');
      }
    } finally {
      setSending(false);
    }
  };

  if (!form) return null;

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose();
      }}
    >
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto border border-blueprint-navy/35 bg-paper-cream text-ink-black shadow-[0_20px_48px_rgba(26,26,46,0.28)]">
        <DialogHeader>
          <DialogTitle className="font-serif text-xl text-ink-black">Contact Form Reply</DialogTitle>
        </DialogHeader>

        {loading ? (
          <LoadingState message="Loading submission..." />
        ) : details ? (
          <div className="space-y-6">
            {submitError && (
              <div className="rounded-sm border border-stamp-red/40 bg-stamp-red/10 px-4 py-3">
                <p className="font-sans text-sm text-stamp-red">{submitError}</p>
              </div>
            )}
            {submitNotice && (
              <div className="rounded-sm border border-gold/40 bg-gold/10 px-4 py-3">
                <p className="font-sans text-sm text-ink-black">{submitNotice}</p>
              </div>
            )}
            <div className="bg-paper-cream p-4 space-y-2">
              <div className="flex justify-between">
                <span className="font-mono text-[10px] uppercase text-ink-muted">From</span>
                <span className="font-sans text-sm">{details.name} ({details.email})</span>
              </div>
              <div className="flex justify-between">
                <span className="font-mono text-[10px] uppercase text-ink-muted">Subject</span>
                <span className="font-sans text-sm">{details.subject || 'No subject'}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-mono text-[10px] uppercase text-ink-muted">Date</span>
                <span className="font-sans text-sm">{formatTimestampForUi(details.created_at)}</span>
              </div>
            </div>

            <div>
              <Label className="font-mono text-[10px] uppercase">Message</Label>
              <div className="p-4 bg-paper-cream mt-1 font-sans text-sm whitespace-pre-wrap">
                {details.message}
              </div>
            </div>

            {details.reply_message && (
              <div className="border-t border-ink-black/10 pt-4">
                <Label className="font-mono text-[10px] uppercase text-forest-green">Previous Reply</Label>
                <div className="p-4 bg-forest-green/5 mt-1 font-sans text-sm whitespace-pre-wrap">
                  {details.reply_message}
                </div>
              </div>
            )}

            <div className="border-t border-ink-black/10 pt-4">
              <Label className="font-mono text-[10px] uppercase">Your Reply</Label>
              <Textarea
                value={replyMessage}
                onChange={(e) => {
                  setReplyMessage(e.target.value);
                  if (submitError) setSubmitError(null);
                }}
                placeholder="Type your response..."
                className="mt-1 min-h-[150px] border-pencil-gray/45 bg-white text-ink-black placeholder:text-pencil-gray/70"
              />
              <Button
                onClick={handleSendReply}
                disabled={!replyMessage.trim() || sending}
                className="mt-4"
              >
                <Reply className="w-4 h-4 mr-2" />
                {sending ? 'Sending...' : 'Send Reply'}
              </Button>
            </div>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

export default function ContactFormManagement() {
  const [forms, setForms] = useState<ContactForm[]>([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 25, total: 0, totalPages: 1 });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedForm, setSelectedForm] = useState<ContactForm | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const loadForms = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getAdminContactForms({
        page: pagination.page,
        limit: pagination.limit,
        search: search || undefined,
        status: statusFilter === 'all' ? undefined : statusFilter,
      });
      setForms(data.submissions);
      setPagination(data.pagination);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Failed to load contact forms');
      }
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.limit, search, statusFilter]);

  useEffect(() => {
    void loadForms();
  }, [loadForms]);

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this submission?')) return;
    try {
      await deleteContactForm(id);
      void loadForms();
    } catch {
      alert('Failed to delete submission');
    }
  };

  const getStatusBadge = (form: ContactForm) => {
    if (form.replied_at) {
      return <span className="inline-flex items-center gap-1 px-2 py-1 bg-forest-green/10 text-forest-green font-mono text-[10px] uppercase"><Check className="w-3 h-3" /> Replied</span>;
    }
    return <span className="inline-flex items-center gap-1 px-2 py-1 bg-gold/20 text-ink-black font-mono text-[10px] uppercase"><X className="w-3 h-3" /> New</span>;
  };

  if (loading && forms.length === 0) {
    return <LoadingState message="Loading contact forms..." />;
  }

  if (error) {
    return <ErrorApology title="Failed to load contact forms" message={error} onRetry={loadForms} />;
  }

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-2 h-2 bg-blueprint-navy" />
          <span className="font-mono text-[10px] font-bold text-blueprint-navy uppercase tracking-[0.2em]">Contact Forms</span>
        </div>
        <h1 className="font-serif text-3xl lg:text-4xl font-semibold text-ink-black">Contact Submissions</h1>
      </div>

      <div className="flex flex-wrap gap-4 mb-6">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-muted" />
          <input
            placeholder="Search by email or name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-paper-surface border border-ink-black/20 focus:border-blueprint-navy focus:outline-none font-sans text-sm"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px]">
            <Filter className="w-4 h-4 mr-2" />
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="new">New</SelectItem>
            <SelectItem value="replied">Replied</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="bg-paper-surface border border-ink-black/10">
        <div className="divide-y divide-ink-black/5">
          {forms.length === 0 ? (
            <div className="p-8 text-center">
              <Mail className="w-12 h-12 text-ink-muted mx-auto mb-4" />
              <p className="font-sans text-ink-muted">No contact forms found</p>
            </div>
          ) : (
            forms.map((form) => (
              <div key={form.id} className="p-4 flex items-start justify-between hover:bg-paper-cream/50">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-1">
                    <h3 className="font-sans font-medium text-ink-black">{form.subject || 'No subject'}</h3>
                    {getStatusBadge(form)}
                  </div>
                  <p className="font-sans text-sm text-ink-muted">
                    From: {form.name} ({form.email})
                  </p>
                  <p className="font-mono text-[10px] text-ink-muted mt-1">
                    {formatTimestampForUi(form.created_at)}
                  </p>
                </div>
                <div className="flex items-center gap-2 ml-4">
                  <button
                    onClick={() => {
                      setSelectedForm(form);
                      setModalOpen(true);
                    }}
                    aria-label={`Reply to ${form.email}`}
                    className="p-2 hover:bg-blueprint-navy/10 text-ink-muted hover:text-blueprint-navy transition-colors"
                    title="Reply"
                  >
                    <Reply className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(form.id)}
                    aria-label={`Delete submission from ${form.email}`}
                    className="p-2 hover:bg-stamp-red/10 text-ink-muted hover:text-stamp-red transition-colors"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="flex items-center justify-between mt-6">
        <p className="font-sans text-sm text-ink-muted">
          Showing {forms.length} of {pagination.total} submissions
        </p>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            disabled={pagination.page <= 1}
            onClick={() => setPagination((p) => ({ ...p, page: p.page - 1 }))}
          >
            Previous
          </Button>
          <span className="font-mono text-sm px-4">
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <Button
            variant="outline"
            disabled={pagination.page >= pagination.totalPages}
            onClick={() => setPagination((p) => ({ ...p, page: p.page + 1 }))}
          >
            Next
          </Button>
        </div>
      </div>

      <ReplyModal
        form={selectedForm}
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onReply={loadForms}
      />
    </div>
  );
}
