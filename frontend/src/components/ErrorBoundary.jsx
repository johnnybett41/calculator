import React from "react";

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    console.error("Frontend crashed:", error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="page">
          <section className="calculator-shell">
            <div className="screen-wrap">
              <p className="label">Application Error</p>
              <h1 className="screen">Something went wrong.</h1>
              <p className="error">Refresh the page to try again.</p>
            </div>
          </section>
        </main>
      );
    }

    return this.props.children;
  }
}
