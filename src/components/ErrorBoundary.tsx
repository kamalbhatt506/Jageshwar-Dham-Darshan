import React from 'react';
import { Language } from '../data/types';
import { UI_COPY } from '../data/translations';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  language?: Language;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = { hasError: false };

  public static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  public componentDidCatch(error: Error): void {
    // Keep console diagnostic minimal without cluttering UI
    console.error('Jageshwar Virtual Darshan runtime boundary:', error);
  }

  public render(): React.ReactNode {
    if (this.state.hasError) {
      const copy = UI_COPY[this.props.language || 'en'];
      return (
        <div className="fallback-screen" role="alert">
          <div className="fallback-card">
            <svg className="shikhara-emblem" viewBox="0 0 64 64" width="48" height="48" aria-hidden="true">
              <path
                d="M32 6 L35 12 L29 12 Z M26 14 H38 L40 20 H24 Z M21 22 H43 L46 34 H18 Z M16 36 H48 V54 H16 Z M27 42 H37 V54 H27 Z"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
            </svg>
            <h1 className="fallback-title">{copy.errorTitle}</h1>
            <p className="fallback-body">{copy.errorBody}</p>
            <button
              type="button"
              className="btn-primary"
              onClick={() => window.location.reload()}
            >
              {copy.reloadButton}
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export function WebGLFallback({ language }: { language: Language }) {
  const copy = UI_COPY[language];
  return (
    <div className="fallback-screen" role="region" aria-label={copy.webglUnavailableTitle}>
      <div className="fallback-card">
        <svg className="shikhara-emblem" viewBox="0 0 64 64" width="52" height="52" aria-hidden="true">
          <path
            d="M32 6 L35 12 L29 12 Z M26 14 H38 L40 20 H24 Z M21 22 H43 L46 34 H18 Z M16 36 H48 V54 H16 Z M27 42 H37 V54 H27 Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
        </svg>
        <h1 className="fallback-title">{copy.webglUnavailableTitle}</h1>
        <p className="fallback-body">{copy.webglUnavailableBody}</p>
        <p className="fallback-note">{copy.asiNotice}</p>
      </div>
    </div>
  );
}
