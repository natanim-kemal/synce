'use client';

const COVERS = [
  'clean-code',
  'thinking-fast-and-slow',
  'design-patterns',
  'deep-work',
  'compilers',
  'atomic-habits',
  'database-systems',
  'pragmatic-programmer',
  'introduction-to-algorithms',
  'computer-networks',
  'mythical-man-month',
  'art-of-computer-programming',
];

export function AuthCover({
  heading,
  sub,
  children,
}: {
  heading: string;
  sub: string;
  children: React.ReactNode;
}) {
  return (
    <div className="auth-page">
      <div className="auth-web">
        <div className="auth-web-art">
          <div className="cover-collage" aria-hidden>
            {COVERS.map((cover) => (
              <div className="paper-tile" key={cover}>
                <img src={`/books/${cover}.webp`} alt="" />
              </div>
            ))}
          </div>
          <div className="cover-shade" />
          <div className="art-content">
            <div className="cover-mark">
              <img src="/synce.png" alt="Synce" />
            </div>
            <div className="cover-brand">Synce</div>
            <h2>Every paper, on every device.</h2>
          </div>
        </div>
        <div className="auth-web-form">
          <div className="form-inner">
            <div className="auth-mobile-brand">
              <img src="/icon.png" alt="" />
              <span>Synce</span>
              <h2>Every paper, on every device.</h2>
            </div>
            <h3>{heading}</h3>
            <p className="form-sub">{sub}</p>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
