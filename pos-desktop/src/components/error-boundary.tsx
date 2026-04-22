import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Button } from './button';

interface Props {
    children?: ReactNode;
}

interface State {
    hasError: boolean;
    error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
    public state: State = {
        hasError: false
    };

    public static getDerivedStateFromError(error: Error): State {
        return { hasError: true, error };
    }

    public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        console.error('POS Error:', error, errorInfo);
    }

    public render() {
        if (this.state.hasError) {
            return (
                <div className="h-screen flex items-center justify-center bg-[var(--background)] p-8">
                    <div className="max-w-lg w-full bg-[var(--card)] rounded-3xl shadow-2xl p-10 text-center border border-[var(--border)]">
                        <div className="w-20 h-20 bg-red-500/10 text-red-500 rounded-2xl flex items-center justify-center mx-auto mb-8 text-4xl">
                            🚫
                        </div>
                        <h1 className="text-3xl font-black mb-4">POS System Error</h1>
                        <p className="text-[var(--muted-foreground)] mb-10 text-lg font-medium">
                            The application encountered a critical error. This has been logged and we recommend restarting the terminal.
                        </p>
                        <div className="flex gap-4">
                            <Button
                                variant="primary"
                                size="lg"
                                className="flex-1 h-14 rounded-xl font-bold"
                                onClick={() => window.location.reload()}
                            >
                                Restart App
                            </Button>
                        </div>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}
