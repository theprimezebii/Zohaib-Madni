import { ImageResponse } from 'next/og';
import { NextRequest } from 'next/server';

export const runtime = 'edge';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const title = searchParams.get('title') || 'ZOLF // NEXUS';
  const category = (
    searchParams.get('tag') ||
    searchParams.get('category') ||
    'TRYHACKME'
  ).toUpperCase();
  const rawTags =
    searchParams.get('tags') || 'Offensive Security,SOC Workflows,MAPTA,Next.js';
  const tags = rawTags
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean)
    .slice(0, 4);

  return new ImageResponse(
    (
      <div
        style={{
          height: '100%',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#05080f',
          backgroundImage:
            'radial-gradient(circle at 88% 18%, rgba(0, 255, 102, 0.18), transparent 42%), radial-gradient(circle at 12% 88%, rgba(0, 229, 255, 0.14), transparent 38%), linear-gradient(rgba(0, 255, 102, 0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 255, 102, 0.04) 1px, transparent 1px)',
          backgroundSize: '100% 100%, 100% 100%, 44px 44px, 44px 44px',
          padding: '52px 64px',
          fontFamily: 'sans-serif',
          color: '#f8fafc',
          borderTop: '4px solid #00FF66',
        }}
      >
        {/* Top Telemetry Bar */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            width: '100%',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                width: '10px',
                height: '10px',
                borderRadius: '999px',
                backgroundColor: '#00FF66',
                boxShadow: '0 0 12px #00FF66',
              }}
            />
            <span
              style={{
                fontSize: 18,
                fontWeight: 700,
                letterSpacing: '0.2em',
                color: '#00FF66',
              }}
            >
              {category}
            </span>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              padding: '6px 14px',
              borderRadius: '6px',
              border: '1px solid rgba(0, 229, 255, 0.35)',
              backgroundColor: 'rgba(0, 229, 255, 0.08)',
              fontSize: 14,
              fontWeight: 600,
              letterSpacing: '0.16em',
              color: '#00E5FF',
            }}
          >
            ZOLF // NEXUS
          </div>
        </div>

        {/* Center Title Block */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            borderLeft: '4px solid #00E5FF',
            paddingLeft: '28px',
          }}
        >
          <h1
            style={{
              fontSize: title.length > 26 ? 56 : 72,
              fontWeight: 800,
              lineHeight: 1.08,
              letterSpacing: '-0.02em',
              color: '#ffffff',
              margin: 0,
            }}
          >
            {title}
          </h1>

          {/* Pill Tags */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '10px',
              marginTop: '24px',
            }}
          >
            {tags.map((tag) => (
              <span
                key={tag}
                style={{
                  fontSize: 18,
                  color: '#cbd5e1',
                  backgroundColor: 'rgba(13, 17, 23, 0.85)',
                  border: '1px solid rgba(148, 163, 184, 0.25)',
                  borderRadius: '6px',
                  padding: '6px 14px',
                }}
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        {/* Bottom Footer Bar */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            width: '100%',
            paddingTop: '20px',
            borderTop: '1px solid rgba(148, 163, 184, 0.16)',
          }}
        >
          <span
            style={{
              fontSize: 22,
              fontWeight: 600,
              color: '#00E5FF',
              letterSpacing: '0.02em',
            }}
          >
            zohaibmadni.pages.dev
          </span>
          <span
            style={{
              fontSize: 16,
              color: '#64748b',
              letterSpacing: '0.12em',
            }}
          >
            ZOHAIB MADNI · SECURITY WRITE-UP
          </span>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  );
}
