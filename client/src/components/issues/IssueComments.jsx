import { useCallback, useEffect, useState } from 'react';
import { MessageSquare, Send, Trash2 } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { commentService } from '../../services/commentService';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ConfirmDialog,
  ErrorMessage,
  LoadingSpinner,
} from '../common';

export function IssueComments({ issueId, projectOwnerId, onCommentAdded }) {
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [commentToDelete, setCommentToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchComments = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const list = await commentService.listComments(issueId);
      setComments(list);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load comments.');
    } finally {
      setLoading(false);
    }
  }, [issueId]);

  useEffect(() => {
    fetchComments();
  }, [fetchComments]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = content.trim();
    if (!trimmed) return;

    setSubmitting(true);
    setError('');
    try {
      const created = await commentService.createComment(issueId, trimmed);
      setComments((prev) => [...prev, created]);
      setContent('');
      onCommentAdded?.();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to post comment.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!commentToDelete) return;
    setDeleting(true);
    try {
      await commentService.deleteComment(issueId, commentToDelete.id);
      setComments((prev) => prev.filter((c) => c.id !== commentToDelete.id));
      setCommentToDelete(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to delete comment.');
      setCommentToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  const canDeleteComment = (comment) => {
    if (!user) return false;
    return (
      user.role === 'admin' ||
      comment.author?.id === user.id ||
      projectOwnerId === user.id
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageSquare className="h-4 w-4 text-slate-500" />
          Comments ({comments.length})
        </CardTitle>
        <CardDescription>Discuss progress, blockers, and implementation details</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <ErrorMessage title="" message={error} />

        {loading ? (
          <LoadingSpinner label="Loading comments..." />
        ) : comments.length === 0 ? (
          <p className="text-sm text-slate-500">No comments yet. Start the discussion below.</p>
        ) : (
          <ul className="space-y-3">
            {comments.map((comment) => (
              <li
                key={comment.id}
                className="rounded-lg border border-slate-200 bg-slate-50 p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-slate-900">
                      {comment.author?.name || 'Unknown'}
                    </span>
                    {comment.author?.role && (
                      <Badge variant="default" className="capitalize">
                        {comment.author.role}
                      </Badge>
                    )}
                    <span className="text-xs text-slate-400">
                      {new Date(comment.createdAt).toLocaleString()}
                    </span>
                  </div>

                  {canDeleteComment(comment) && (
                    <button
                      type="button"
                      onClick={() => setCommentToDelete(comment)}
                      aria-label="Delete comment"
                      className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
                <p className="mt-2 whitespace-pre-wrap text-sm text-slate-700">{comment.content}</p>
              </li>
            ))}
          </ul>
        )}

        <form onSubmit={handleSubmit} className="space-y-2 border-t border-slate-200 pt-4">
          <textarea
            rows={3}
            maxLength={2000}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write a comment..."
            className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
          <div className="flex justify-end">
            <Button type="submit" size="sm" loading={submitting} disabled={!content.trim()}>
              <Send className="h-3.5 w-3.5" />
              Post Comment
            </Button>
          </div>
        </form>
      </CardContent>

      <ConfirmDialog
        isOpen={Boolean(commentToDelete)}
        onClose={() => setCommentToDelete(null)}
        onConfirm={handleDelete}
        title="Delete Comment"
        message="Are you sure you want to delete this comment?"
        confirmLabel="Delete"
        loading={deleting}
      />
    </Card>
  );
}
