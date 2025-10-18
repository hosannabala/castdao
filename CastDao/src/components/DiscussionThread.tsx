import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';

type Discussion = {
  id: string;
  proposal_id: string;
  fid: number;
  content: string;
  parent_id: string | null;
  created_at: string;
  user: {
    username: string;
    avatar_url: string;
  };
};

type DiscussionThreadProps = {
  proposalId: string;
  currentFid?: number;
};

export default function DiscussionThread({ proposalId, currentFid }: DiscussionThreadProps) {
  const [discussions, setDiscussions] = useState<Discussion[]>([]);
  const [loading, setLoading] = useState(true);
  const [comment, setComment] = useState('');
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  
  useEffect(() => {
    fetchDiscussions();
  }, [proposalId]);
  
  const fetchDiscussions = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/discussions?proposal_id=${proposalId}`);
      const data = await res.json();
      setDiscussions(data.discussions || []);
    } catch (error) {
      console.error('Error fetching discussions:', error);
    } finally {
      setLoading(false);
    }
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!comment.trim() || !currentFid) return;
    
    setSubmitting(true);
    try {
      const res = await fetch('/api/discussions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          proposal_id: proposalId,
          fid: currentFid,
          content: comment,
          parent_id: replyTo
        }),
      });
      
      if (res.ok) {
        setComment('');
        setReplyTo(null);
        fetchDiscussions();
      } else {
        const error = await res.json();
        throw new Error(error.message || 'Failed to post comment');
      }
    } catch (error) {
      console.error('Error posting comment:', error);
      alert('Failed to post comment. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };
  
  // Organize discussions into threads
  const threadedDiscussions = discussions.reduce((acc, discussion) => {
    if (!discussion.parent_id) {
      // This is a top-level comment
      acc.push({
        ...discussion,
        replies: discussions.filter(d => d.parent_id === discussion.id)
      });
    }
    return acc;
  }, [] as (Discussion & { replies: Discussion[] })[]);
  
  // Format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };
  
  return (
    <div className="mt-8">
      <h2 className="text-2xl font-bold mb-4">Discussion</h2>
      
      {/* Comment form */}
      {currentFid && (
        <form onSubmit={handleSubmit} className="mb-6">
          <div className="mb-2">
            {replyTo && (
              <div className="flex items-center text-sm text-gray-400 mb-2">
                <span>Replying to comment</span>
                <button 
                  type="button"
                  onClick={() => setReplyTo(null)}
                  className="ml-2 text-purple-400 hover:text-purple-300"
                >
                  Cancel
                </button>
              </div>
            )}
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Add to the discussion..."
              className="w-full p-3 bg-gray-800 border border-gray-700 rounded-md text-white"
              rows={3}
              required
            />
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting || !comment.trim()}
              className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? 'Posting...' : 'Post Comment'}
            </button>
          </div>
        </form>
      )}
      
      {/* Discussion threads */}
      {loading ? (
        <div className="flex justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-purple-500"></div>
        </div>
      ) : threadedDiscussions.length > 0 ? (
        <div className="space-y-6">
          {threadedDiscussions.map(discussion => (
            <div key={discussion.id} className="bg-gray-800 rounded-lg p-4">
              {/* Main comment */}
              <div className="flex items-start mb-4">
                <div className="flex-shrink-0 mr-3">
                  <div className="w-10 h-10 bg-purple-600 rounded-full flex items-center justify-center text-white">
                    {discussion.user?.avatar_url ? (
                      <img 
                        src={discussion.user.avatar_url} 
                        alt={discussion.user.username || `FID: ${discussion.fid}`}
                        className="w-10 h-10 rounded-full"
                      />
                    ) : (
                      discussion.user?.username?.charAt(0) || discussion.fid.toString().charAt(0)
                    )}
                  </div>
                </div>
                <div className="flex-1">
                  <div className="flex items-center mb-1">
                    <h3 className="font-medium text-white">
                      {discussion.user?.username || `FID: ${discussion.fid}`}
                    </h3>
                    <span className="ml-2 text-sm text-gray-400">
                      {formatDate(discussion.created_at)}
                    </span>
                  </div>
                  <div className="text-gray-200 whitespace-pre-wrap">{discussion.content}</div>
                  {currentFid && (
                    <button
                      onClick={() => setReplyTo(discussion.id)}
                      className="mt-2 text-sm text-purple-400 hover:text-purple-300"
                    >
                      Reply
                    </button>
                  )}
                </div>
              </div>
              
              {/* Replies */}
              {discussion.replies.length > 0 && (
                <div className="ml-12 space-y-4 border-l-2 border-gray-700 pl-4">
                  {discussion.replies.map(reply => (
                    <div key={reply.id} className="flex items-start">
                      <div className="flex-shrink-0 mr-3">
                        <div className="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center text-white text-sm">
                          {reply.user?.avatar_url ? (
                            <img 
                              src={reply.user.avatar_url} 
                              alt={reply.user.username || `FID: ${reply.fid}`}
                              className="w-8 h-8 rounded-full"
                            />
                          ) : (
                            reply.user?.username?.charAt(0) || reply.fid.toString().charAt(0)
                          )}
                        </div>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center mb-1">
                          <h3 className="font-medium text-white text-sm">
                            {reply.user?.username || `FID: ${reply.fid}`}
                          </h3>
                          <span className="ml-2 text-xs text-gray-400">
                            {formatDate(reply.created_at)}
                          </span>
                        </div>
                        <div className="text-gray-200 text-sm whitespace-pre-wrap">{reply.content}</div>
                        {currentFid && (
                          <button
                            onClick={() => setReplyTo(discussion.id)}
                            className="mt-1 text-xs text-purple-400 hover:text-purple-300"
                          >
                            Reply
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-gray-800 rounded-lg p-6 text-center">
          <p className="text-gray-400">No comments yet. Be the first to start the discussion!</p>
        </div>
      )}
    </div>
  );
}