import { Component } from 'react';
import type { ReactNode } from 'react';

interface Props {
    children: ReactNode;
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

    public render() {
        if (this.state.hasError) {
            return (
                <div className="flex flex-col items-center justify-center h-screen bg-red-50 text-red-900 p-8">
                    <h1 className="text-4xl font-black mb-4">Critical System Error</h1>
                    <p className="mb-8 text-lg">{this.state.error?.message}</p>
                    <button
                        className="px-6 py-3 bg-red-600 text-white font-bold rounded-lg shadow-lg hover:bg-red-700"
                        onClick={() => window.location.reload()}
                    >
                        Restart POS System
                    </button>
                </div>
            );
        }

        return this.props.children;
    }
}
