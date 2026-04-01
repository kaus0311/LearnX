import { Component, ReactNode } from "react";
import { DndProvider } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

class DndErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, errorMessage: "" };
  }

  static getDerivedStateFromError(error: Error): State {
    if (error.message.includes("Cannot have two HTML5 backends")) {
      return {
        hasError: true,
        errorMessage: "Drag-and-drop temporarily unavailable. Please refresh the page.",
      };
    }
    return { hasError: false, errorMessage: "" };
  }

  componentDidCatch(error: Error, errorInfo: any) {
    console.error("DnD Error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      // Render children without DnD instead of showing error
      return this.props.children;
    }

    return this.props.children;
  }
}

export function DndWrapper({ children }: Props) {
  return (
    <DndErrorBoundary>
      <DndProvider backend={HTML5Backend}>
        {children}
      </DndProvider>
    </DndErrorBoundary>
  );
}
