import { NextApiRequest, NextApiResponse } from 'next';
import { createCanvas, loadImage, registerFont } from 'canvas';
import path from 'path';

// Register fonts
try {
  registerFont(path.resolve('./public/fonts/Inter-Bold.ttf'), { family: 'Inter', weight: 'bold' });
  registerFont(path.resolve('./public/fonts/Inter-Medium.ttf'), { family: 'Inter', weight: 'medium' });
  registerFont(path.resolve('./public/fonts/Inter-Regular.ttf'), { family: 'Inter', weight: 'normal' });
} catch (e) {
  console.error('Error registering fonts:', e);
}

// Mock data for discussions
const mockDiscussions = [
  {
    id: '1',
    fid: 1001,
    username: 'alice.eth',
    content: 'This proposal makes a lot of sense. I fully support it!',
    created_at: '2023-06-15T10:30:00Z',
    replies: []
  },
  {
    id: '2',
    fid: 1002,
    username: 'bob.lens',
    content: 'I have some concerns about the implementation timeline. Can we discuss further?',
    created_at: '2023-06-15T11:45:00Z',
    replies: [
      {
        id: '5',
        fid: 1001,
        username: 'alice.eth',
        content: 'What specific concerns do you have? Happy to address them.',
        created_at: '2023-06-15T12:15:00Z'
      }
    ]
  },
  {
    id: '3',
    fid: 1003,
    username: 'carol.fc',
    content: 'Great proposal! I think this will really help our community grow.',
    created_at: '2023-06-15T14:20:00Z',
    replies: []
  },
  {
    id: '4',
    fid: 1004,
    username: 'dave.xyz',
    content: 'I'd like to suggest a small modification to point #3. Instead of X, we could do Y.',
    created_at: '2023-06-15T16:05:00Z',
    replies: []
  },
  {
    id: '6',
    fid: 1005,
    username: 'eve.cast',
    content: 'Has anyone considered the impact on our existing systems?',
    created_at: '2023-06-16T09:10:00Z',
    replies: [
      {
        id: '7',
        fid: 1002,
        username: 'bob.lens',
        content: 'Good point. I think we need to do a thorough analysis before proceeding.',
        created_at: '2023-06-16T09:45:00Z'
      },
      {
        id: '8',
        fid: 1004,
        username: 'dave.xyz',
        content: 'I've already done some preliminary testing and it seems compatible.',
        created_at: '2023-06-16T10:30:00Z'
      }
    ]
  },
  {
    id: '9',
    fid: 1006,
    username: 'frank.eth',
    content: 'I think we should move forward with this ASAP. The benefits outweigh the risks.',
    created_at: '2023-06-16T13:15:00Z',
    replies: []
  },
  {
    id: '10',
    fid: 1007,
    username: 'grace.fc',
    content: 'Has the team considered the budget implications? This seems costly.',
    created_at: '2023-06-16T15:40:00Z',
    replies: []
  }
];

// Helper function to format date
function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

// Helper function to truncate text
function truncateText(ctx: any, text: string, maxWidth: number): string {
  let truncated = text;
  
  while (ctx.measureText(truncated + '...').width > maxWidth && truncated.length > 0) {
    truncated = truncated.slice(0, -1);
  }
  
  return truncated.length < text.length ? truncated + '...' : text;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const { proposalId, page = '1' } = req.query;
    const pageNumber = parseInt(page as string, 10) || 1;
    const pageSize = 3; // Number of comments per page
    
    // Calculate start and end indices for pagination
    const startIndex = (pageNumber - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    
    // Get paginated discussions
    const paginatedDiscussions = mockDiscussions.slice(startIndex, endIndex);
    
    // Create canvas
    const width = 1200;
    const height = 630;
    const canvas = createCanvas(width, height);
    const ctx = canvas.getContext('2d');
    
    // Draw background
    ctx.fillStyle = '#0F172A'; // Dark blue background
    ctx.fillRect(0, 0, width, height);
    
    // Draw header
    ctx.fillStyle = '#1E293B'; // Slightly lighter blue for header
    ctx.fillRect(0, 0, width, 100);
    
    // Draw CastDAO logo and title
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 36px Inter';
    ctx.fillText('CastDAO Discussion', 50, 65);
    
    // Draw proposal info
    ctx.font = 'medium 20px Inter';
    ctx.fillStyle = '#94A3B8';
    ctx.fillText(`Proposal #${proposalId} • Page ${pageNumber} of discussions`, 50, 130);
    
    // Draw divider
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(50, 150);
    ctx.lineTo(width - 50, 150);
    ctx.stroke();
    
    // Draw discussions
    let yPosition = 190;
    
    if (paginatedDiscussions.length === 0) {
      // No discussions to display
      ctx.font = 'medium 24px Inter';
      ctx.fillStyle = '#94A3B8';
      ctx.textAlign = 'center';
      ctx.fillText('No discussions found for this proposal.', width / 2, height / 2);
      ctx.fillText('Be the first to comment!', width / 2, height / 2 + 40);
    } else {
      // Draw each discussion
      for (const discussion of paginatedDiscussions) {
        // Username and date
        ctx.font = 'bold 22px Inter';
        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'left';
        ctx.fillText(discussion.username, 50, yPosition);
        
        ctx.font = 'normal 18px Inter';
        ctx.fillStyle = '#94A3B8';
        ctx.fillText(formatDate(discussion.created_at), 50 + ctx.measureText(discussion.username).width + 15, yPosition);
        
        // Comment content
        ctx.font = 'normal 20px Inter';
        ctx.fillStyle = '#E2E8F0';
        
        // Handle multi-line text
        const maxWidth = width - 100;
        const words = discussion.content.split(' ');
        let line = '';
        let testLine = '';
        let lineHeight = 28;
        let contentY = yPosition + 35;
        
        for (let i = 0; i < words.length; i++) {
          testLine = line + words[i] + ' ';
          const metrics = ctx.measureText(testLine);
          
          if (metrics.width > maxWidth && i > 0) {
            ctx.fillText(line, 50, contentY);
            line = words[i] + ' ';
            contentY += lineHeight;
            
            // Limit to 2 lines
            if (contentY > yPosition + 35 + lineHeight) {
              // If we're on the third line, truncate and add ellipsis
              line = truncateText(ctx, line + words.slice(i + 1).join(' '), maxWidth);
              ctx.fillText(line, 50, contentY);
              break;
            }
          } else {
            line = testLine;
          }
        }
        
        if (contentY <= yPosition + 35 + lineHeight) {
          ctx.fillText(line, 50, contentY);
        }
        
        // Show reply count if any
        if (discussion.replies && discussion.replies.length > 0) {
          ctx.font = 'medium 18px Inter';
          ctx.fillStyle = '#8B5CF6'; // Purple for reply count
          ctx.fillText(`${discussion.replies.length} ${discussion.replies.length === 1 ? 'reply' : 'replies'}`, 50, contentY + 35);
        }
        
        // Update yPosition for next comment
        yPosition = contentY + (discussion.replies && discussion.replies.length > 0 ? 70 : 50);
        
        // Draw divider between comments
        if (paginatedDiscussions.indexOf(discussion) < paginatedDiscussions.length - 1) {
          ctx.strokeStyle = '#334155';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(50, yPosition - 15);
          ctx.lineTo(width - 50, yPosition - 15);
          ctx.stroke();
        }
      }
    }
    
    // Draw footer
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(0, height - 80, width, 80);
    
    ctx.font = 'medium 20px Inter';
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.fillText('Join the discussion on CastDAO', width / 2, height - 30);
    
    // Convert canvas to buffer and send as response
    const buffer = canvas.toBuffer('image/png');
    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Cache-Control', 'public, max-age=60');
    res.status(200).send(buffer);
  } catch (error) {
    console.error('Error generating discussion image:', error);
    res.status(500).json({ error: 'Failed to generate image' });
  }
}