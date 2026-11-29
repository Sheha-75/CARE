import { Component, ReactNode } from 'react';
import { Alert, Button } from '@mui/material';

export default class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error: unknown) { console.error('UI error', error); }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <Alert severity="error" action={<Button color="inherit" onClick={() => window.location.reload()}>Reload</Button>}>
        Something went wrong while displaying this page. Reload to continue; your data is safe on the server.
      </Alert>
    );
  }
}
