import { ImageResponse } from '@vercel/og';
import { NextRequest } from 'next/server';

export const config = {
  runtime: 'edge',
};

export default async function handler(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    
    // Get parameters
    const type = searchParams.get('type') || 'home';
    const proposal = searchParams.get('proposal');
    const dao = searchParams.get('dao');
    const yes = searchParams.get('yes');
    const no = searchParams.get('no');
    const choice = searchParams.get('choice');
    const reaction = searchParams.get('reaction');
    const fire = searchParams.get('fire');
    const bulb = searchParams.get('bulb');
    const skull = searchParams.get('skull');
    const badge = searchParams.get('badge');
    const mode = searchParams.get('mode');

    // Generate image based on type
    switch (type) {
      case 'proposal':
        return new ImageResponse(
          (
            <div
              style={{
                height: '100%',
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: '#111827',
                color: 'white',
                padding: '40px',
              }}
            >
              <div style={{ fontSize: 24, marginBottom: '10px' }}>{dao} DAO</div>
              <div style={{ fontSize: 40, fontWeight: 'bold', marginBottom: '20px', textAlign: 'center', maxWidth: '90%' }}>
                {proposal}
              </div>
              <div style={{ fontSize: 30, marginBottom: '20px', color: '#9CA3AF' }}>
                {mode === 'sentiment' ? 'React with sentiment' : 'Vote Yes or No'}
              </div>
              <div style={{ display: 'flex', gap: '20px' }}>
                {mode === 'sentiment' ? (
                  <>
                    <div style={{ padding: '10px 20px', backgroundColor: '#EF4444', borderRadius: '8px', fontSize: 24 }}>
                      🔥 Love it
                    </div>
                    <div style={{ padding: '10px 20px', backgroundColor: '#3B82F6', borderRadius: '8px', fontSize: 24 }}>
                      💡 Interesting
                    </div>
                    <div style={{ padding: '10px 20px', backgroundColor: '#6B7280', borderRadius: '8px', fontSize: 24 }}>
                      💀 No
                    </div>
                  </>
                ) : (
                  <>
                    <div style={{ padding: '10px 20px', backgroundColor: '#10B981', borderRadius: '8px', fontSize: 24 }}>
                      Yes
                    </div>
                    <div style={{ padding: '10px 20px', backgroundColor: '#EF4444', borderRadius: '8px', fontSize: 24 }}>
                      No
                    </div>
                  </>
                )}
              </div>
            </div>
          ),
          { width: 1200, height: 630 }
        );

      case 'sentiment':
        const fireCount = parseInt(fire || '0');
        const bulbCount = parseInt(bulb || '0');
        const skullCount = parseInt(skull || '0');
        const totalReactions = fireCount + bulbCount + skullCount;
        const firePercentage = totalReactions > 0 ? Math.round((fireCount / totalReactions) * 100) : 0;
        const bulbPercentage = totalReactions > 0 ? Math.round((bulbCount / totalReactions) * 100) : 0;
        const skullPercentage = totalReactions > 0 ? Math.round((skullCount / totalReactions) * 100) : 0;

        return new ImageResponse(
          (
            <div
              style={{
                height: '100%',
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: '#111827',
                color: 'white',
                padding: '40px',
              }}
            >
              <div style={{ fontSize: 40, fontWeight: 'bold', marginBottom: '20px', textAlign: 'center', maxWidth: '90%' }}>
                {proposal}
              </div>
              <div style={{ fontSize: 30, marginBottom: '10px' }}>
                You reacted: <span style={{ fontWeight: 'bold' }}>{reaction}</span>
              </div>
              {badge && (
                <div style={{ fontSize: 24, padding: '10px 20px', backgroundColor: '#374151', borderRadius: '8px', marginBottom: '20px' }}>
                  Your badge: {badge}
                </div>
              )}
              <div style={{ fontSize: 24, marginBottom: '20px' }}>Current Sentiment</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', width: '80%' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                    <div>🔥 Love it</div>
                    <div>{firePercentage}%</div>
                  </div>
                  <div style={{ width: '100%', height: '20px', backgroundColor: '#374151', borderRadius: '10px', overflow: 'hidden' }}>
                    <div style={{ width: `${firePercentage}%`, height: '100%', backgroundColor: '#EF4444' }} />
                  </div>
                </div>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                    <div>💡 Interesting</div>
                    <div>{bulbPercentage}%</div>
                  </div>
                  <div style={{ width: '100%', height: '20px', backgroundColor: '#374151', borderRadius: '10px', overflow: 'hidden' }}>
                    <div style={{ width: `${bulbPercentage}%`, height: '100%', backgroundColor: '#3B82F6' }} />
                  </div>
                </div>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                    <div>💀 No</div>
                    <div>{skullPercentage}%</div>
                  </div>
                  <div style={{ width: '100%', height: '20px', backgroundColor: '#374151', borderRadius: '10px', overflow: 'hidden' }}>
                    <div style={{ width: `${skullPercentage}%`, height: '100%', backgroundColor: '#6B7280' }} />
                  </div>
                </div>
              </div>
              <div style={{ marginTop: '20px', fontSize: '24px' }}>Total reactions: {totalReactions}</div>
            </div>
          ),
          { width: 1200, height: 630 }
        );

      default:
        return new ImageResponse(
          (
            <div
              style={{
                height: '100%',
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: '#111827',
                color: 'white',
                padding: '40px',
              }}
            >
              <div style={{ fontSize: 60, fontWeight: 'bold', marginBottom: '20px' }}>CastDAO v2</div>
              <div style={{ fontSize: 30, textAlign: 'center', maxWidth: '80%' }}>
                Create and vote on proposals with reputation, badges, and sentiment voting
              </div>
            </div>
          ),
          { width: 1200, height: 630 }
        );
    }
  } catch (error) {
    console.error('Error generating OG image:', error);
    return new Response('Error generating image', { status: 500 });
  }
}