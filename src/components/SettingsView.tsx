import { Settings, Link2, RefreshCw, CheckCircle, XCircle, Copy, Palette } from "lucide-react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Label } from "./ui/label";
import { Separator } from "./ui/separator";
import { useState } from "react";
import { toast } from "sonner@2.0.3";

interface SettingsViewProps {
  courseId: string;
  courseName: string;
  courseColor: string;
  theme: any;
  hasPermission: (courseId: string, role: string) => boolean;
  canvasSettings: {
    accessToken: string;
    webhookUrl: string;
    connected: boolean;
    lastSync: Date | null;
    syncing: boolean;
  };
  onColorChange: (courseId: string, color: string) => void;
  onCanvasTokenChange: (courseId: string, token: string) => void;
  onCanvasConnect: (courseId: string) => void;
  onCanvasDisconnect: (courseId: string) => void;
  onCanvasSync: (courseId: string) => void;
  onCopyWebhook: (url: string) => void;
}

const PRESET_COLORS = [
  "#3B82F6", // Blue
  "#EC4899", // Pink
  "#8B5CF6", // Purple
  "#10B981", // Green
  "#F59E0B", // Amber
  "#EF4444", // Red
  "#06B6D4", // Cyan
  "#8C1D40", // Maroon (ASU)
  "#FFC627", // Gold (ASU)
  "#6366F1", // Indigo
];

export function SettingsView({
  courseId,
  courseName,
  courseColor,
  theme,
  hasPermission,
  canvasSettings,
  onColorChange,
  onCanvasTokenChange,
  onCanvasConnect,
  onCanvasDisconnect,
  onCanvasSync,
  onCopyWebhook,
}: SettingsViewProps) {
  const [accessToken, setAccessToken] = useState(canvasSettings.accessToken);
  const [canvasCourseId, setCanvasCourseId] = useState("");

  return (
    <div className="space-y-6">
      {/* Settings Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl" style={{ color: theme.text }}>
          <Settings className="inline mr-3 mb-1" size={32} />
          Course Settings
        </h1>
      </div>

      {/* Course Appearance */}
      <div
        className="rounded-lg p-6 border"
        style={{
          backgroundColor: theme.bgSecondary,
          borderColor: theme.border,
        }}
      >
        <h2 className="mb-4 flex items-center gap-2" style={{ color: theme.text }}>
          <Palette size={20} />
          Course Appearance
        </h2>
        <div className="space-y-4">
          <div>
            <Label className="mb-2 block" style={{ color: theme.textSecondary }}>
              Course Name
            </Label>
            <p style={{ color: theme.text }}>{courseName}</p>
          </div>

          <div>
            <Label className="mb-2 block" style={{ color: theme.textSecondary }}>
              Course Color
            </Label>
            <div className="flex items-center gap-4">
              <div
                className="w-12 h-12 rounded-lg border-2"
                style={{
                  backgroundColor: courseColor,
                  borderColor: theme.border,
                }}
              />
              <div className="flex-1">
                <div className="grid grid-cols-5 gap-2">
                  {PRESET_COLORS.map((color) => (
                    <button
                      key={color}
                      onClick={() => onColorChange(courseId, color)}
                      className="w-10 h-10 rounded-lg border-2 transition-all hover:scale-110"
                      style={{
                        backgroundColor: color,
                        borderColor: courseColor === color ? "#FFC627" : theme.border,
                        boxShadow: courseColor === color ? "0 0 0 2px #FFC627" : "none",
                      }}
                    />
                  ))}
                </div>
                <div className="mt-3 flex items-center gap-2">
                  <Input
                    type="color"
                    value={courseColor}
                    onChange={(e) => onColorChange(courseId, e.target.value)}
                    className="w-20 h-10 cursor-pointer"
                    style={{
                      backgroundColor: theme.bg,
                      borderColor: theme.border,
                    }}
                  />
                  <span className="text-sm" style={{ color: theme.textMuted }}>
                    Custom color
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Canvas Integration & Course ID */}
      {hasPermission(courseId, "Instructor") && (
        <div
          className="rounded-lg p-6 border"
          style={{
            backgroundColor: theme.bgSecondary,
            borderColor: theme.border,
          }}
        >
          <h2 className="mb-4 flex items-center gap-2" style={{ color: theme.text }}>
            <Link2 size={20} />
            Canvas LMS Integration
          </h2>

          <div className="space-y-4">
            {/* Connection Status */}
            <div
              className="flex items-center gap-3 p-3 rounded-lg"
              style={{ backgroundColor: theme.bg }}
            >
              <div className="flex items-center gap-2">
                {canvasSettings.connected ? (
                  <CheckCircle size={20} style={{ color: "#10B981" }} />
                ) : (
                  <XCircle size={20} style={{ color: "#EF4444" }} />
                )}
                <span style={{ color: theme.text }}>
                  {canvasSettings.connected ? "Connected" : "Not Connected"}
                </span>
              </div>
              {canvasSettings.connected && canvasSettings.lastSync && (
                <span className="text-sm" style={{ color: theme.textMuted }}>
                  Last sync:{" "}
                  {canvasSettings.lastSync.toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              )}
            </div>

            {/* Course ID Input */}
            <div>
              <Label className="mb-2 block" style={{ color: theme.textSecondary }}>
                Canvas Course ID
              </Label>
              <div className="flex gap-2">
                <Input
                  type="text"
                  placeholder="Enter Canvas Course ID..."
                  value={canvasCourseId}
                  onChange={(e) => setCanvasCourseId(e.target.value)}
                  style={{
                    backgroundColor: theme.bg,
                    borderColor: theme.border,
                    color: theme.text,
                  }}
                  className="flex-1"
                />
                <Button
                  onClick={() => {
                    if (canvasCourseId.trim()) {
                      toast.success("Canvas Course ID saved successfully");
                    } else {
                      toast.error("Please enter a Course ID");
                    }
                  }}
                  disabled={!canvasCourseId.trim()}
                  style={{
                    backgroundColor: "#8C1D40",
                    color: "white",
                  }}
                  className="hover:opacity-90"
                >
                  Save
                </Button>
              </div>
              <p className="text-xs mt-2" style={{ color: theme.textMuted }}>
                Find the Course ID in your Canvas course URL
              </p>
            </div>

            <Separator style={{ backgroundColor: theme.border }} />

            {/* Access Token */}
            <div>
              <Label className="mb-2 block" style={{ color: theme.textSecondary }}>
                Canvas Access Token
              </Label>
              <div className="flex gap-2">
                <Input
                  type="password"
                  placeholder="Enter your Canvas API token..."
                  value={canvasSettings.accessToken}
                  onChange={(e) => onCanvasTokenChange(courseId, e.target.value)}
                  disabled={canvasSettings.connected}
                  style={{
                    backgroundColor: theme.bg,
                    borderColor: theme.border,
                    color: theme.text,
                  }}
                  className="flex-1"
                />
                {canvasSettings.connected ? (
                  <Button
                    onClick={() => onCanvasDisconnect(courseId)}
                    variant="outline"
                    style={{
                      borderColor: "#EF4444",
                      color: "#EF4444",
                      backgroundColor: "transparent",
                    }}
                    className="hover:opacity-80"
                  >
                    Disconnect
                  </Button>
                ) : (
                  <Button
                    onClick={() => onCanvasConnect(courseId)}
                    disabled={!canvasSettings.accessToken.trim()}
                    style={{
                      backgroundColor: "#8C1D40",
                      color: "white",
                    }}
                    className="hover:opacity-90"
                  >
                    Connect
                  </Button>
                )}
              </div>
              <p className="text-xs mt-2" style={{ color: theme.textMuted }}>
                Generate an access token from your Canvas account settings
              </p>
            </div>

            {/* Webhook URL */}
            {canvasSettings.connected && (
              <>
                <Separator style={{ backgroundColor: theme.border }} />
                
                <div>
                  <Label className="mb-2 block" style={{ color: theme.textSecondary }}>
                    Webhook URL (for Canvas)
                  </Label>
                  <div className="flex gap-2">
                    <Input
                      type="text"
                      value={canvasSettings.webhookUrl}
                      readOnly
                      style={{
                        backgroundColor: theme.bg,
                        borderColor: theme.border,
                        color: theme.text,
                      }}
                      className="flex-1 font-mono text-sm"
                    />
                    <Button
                      onClick={() => onCopyWebhook(canvasSettings.webhookUrl)}
                      variant="outline"
                      style={{
                        borderColor: theme.border,
                        color: theme.text,
                        backgroundColor: "transparent",
                      }}
                      className="hover:opacity-80"
                    >
                      <Copy size={16} />
                    </Button>
                  </div>
                  <p className="text-xs mt-2" style={{ color: theme.textMuted }}>
                    Configure this URL in Canvas to receive real-time updates
                  </p>
                </div>

                {/* Sync Button */}
                <div className="flex items-center gap-2">
                  <Button
                    onClick={() => onCanvasSync(courseId)}
                    disabled={canvasSettings.syncing}
                    style={{
                      backgroundColor: "#8C1D40",
                      color: "white",
                    }}
                    className="hover:opacity-90 flex items-center gap-2"
                  >
                    <RefreshCw size={16} className={canvasSettings.syncing ? "animate-spin" : ""} />
                    {canvasSettings.syncing ? "Syncing..." : "Sync Now"}
                  </Button>
                  <span className="text-sm" style={{ color: theme.textMuted }}>
                    Manually sync grades and assignments with Canvas
                  </span>
                </div>
              </>
            )}

            <Separator style={{ backgroundColor: theme.border }} />

            {/* Request All Students to Join Button */}
            <div>
              <Button
                onClick={() => {
                  toast.success("Join request sent to all students");
                }}
                style={{
                  backgroundColor: "#FFC627",
                  color: "#1a1a1a",
                }}
                className="hover:opacity-90 font-medium"
              >
                Request All Students to Join
              </Button>
              <p className="text-xs mt-2" style={{ color: theme.textMuted }}>
                Send an invitation link to all students enrolled in the Canvas course
              </p>
            </div>

            {/* Info Box */}
            <div
              className="p-4 rounded-lg border-l-4"
              style={{
                backgroundColor: theme.bg,
                borderLeftColor: "#FFC627",
              }}
            >
              <h4 className="mb-2 flex items-center gap-2" style={{ color: theme.text }}>
                <span>📚</span>
                About Canvas Integration
              </h4>
              <ul className="text-sm space-y-1" style={{ color: theme.textSecondary }}>
                <li>• Sync assignments and grades between ASU Planner and Canvas</li>
                <li>• Link individual assignments to Canvas in the Grades view</li>
                <li>• Automatically receive updates through webhooks</li>
                <li>• Access tokens are stored securely and never shared</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Permissions Notice for Non-Instructors */}
      {!hasPermission(courseId, "Instructor") && (
        <div
          className="rounded-lg p-6 border text-center"
          style={{
            backgroundColor: theme.bgSecondary,
            borderColor: theme.border,
          }}
        >
          <p style={{ color: theme.textMuted }}>
            Only course instructors can modify settings
          </p>
        </div>
      )}
    </div>
  );
}