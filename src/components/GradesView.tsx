import { Award, Link2 } from "lucide-react";
import { Input } from "./ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";

interface Assignment {
  id: string;
  name: string;
  type: "reading" | "quiz" | "video" | "coding" | "syllabus" | "grades" | "announcements" | "external" | "analytics";
  status: "not-started" | "in-progress" | "done";
  gradeEarned?: number;
  gradeMax?: number;
  canvasAssignmentId?: string;
}

interface Module {
  id: string;
  name: string;
  assignments: Assignment[];
  collapsed: boolean;
  isCourseInfo?: boolean;
}

interface GradesViewProps {
  courseId: string;
  modules: Module[];
  theme: any;
  hasPermission: (courseId: string, role: string) => boolean;
  courseWeightages: {
    reading: number;
    quiz: number;
    video: number;
    coding: number;
  };
  handleWeightageChange: (type: "reading" | "quiz" | "video" | "coding", value: number) => void;
  calculateStudentGrade: (courseId: string) => {
    finalGrade: number;
    typeScores: Record<string, { earned: number; max: number }>;
  };
  linkAssignmentToCanvas: (courseId: string, moduleId: string, assignmentId: string, canvasAssignmentId: string) => void;
  isStudentView?: boolean;
}

export function GradesView({
  courseId,
  modules,
  theme,
  hasPermission,
  courseWeightages,
  handleWeightageChange,
  calculateStudentGrade,
  linkAssignmentToCanvas,
  isStudentView,
}: GradesViewProps) {
  const { finalGrade, typeScores } = calculateStudentGrade(courseId);

  // Mock Canvas assignments for demonstration
  const canvasAssignments = [
    { id: "canvas-101", name: "Canvas: Week 1 Video" },
    { id: "canvas-102", name: "Canvas: Reading Assignment 1" },
    { id: "canvas-201", name: "Canvas: Chapter 1 Questions" },
    { id: "canvas-202", name: "Canvas: Week 1 Quiz" },
    { id: "canvas-203", name: "Canvas: Lab 1" },
    { id: "canvas-301", name: "Canvas: Limits Reading" },
    { id: "canvas-302", name: "Canvas: Quiz 2" },
    { id: "canvas-401", name: "Canvas: Essay 1" },
    { id: "canvas-402", name: "Canvas: Grammar Test" },
  ];

  const getTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      reading: "#3B82F6",
      quiz: "#8B5CF6",
      video: "#10B981",
      coding: "#F59E0B",
    };
    return colors[type] || "#6B7280";
  };

  return (
    <div className="space-y-6">
      {/* Grades Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl" style={{ color: theme.text }}>
          <Award className="inline mr-3 mb-1" size={32} />
          Grades
        </h1>
      </div>

      {/* Weightages (Instructor/TA only) - NOT in student view */}
      {hasPermission(courseId, "Instructor") && !isStudentView && (
        <div
          className="rounded-lg p-6 border"
          style={{
            backgroundColor: theme.bgSecondary,
            borderColor: theme.border,
          }}
        >
          <h2 className="mb-4" style={{ color: theme.text }}>
            Assignment Type Weightages
          </h2>
          <div className="grid grid-cols-2 gap-4">
            {Object.entries(courseWeightages).map(([type, weight]) => (
              <div key={type} className="space-y-2">
                <label className="flex items-center gap-2" style={{ color: theme.text }}>
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{
                      backgroundColor: getTypeColor(type),
                    }}
                  />
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </label>
                <div className="flex items-center gap-2">
                  <Input
                    type="number"
                    min="0"
                    max="100"
                    value={weight}
                    onChange={(e) =>
                      handleWeightageChange(
                        type as "reading" | "quiz" | "video" | "coding",
                        parseInt(e.target.value) || 0
                      )
                    }
                    style={{
                      backgroundColor: theme.bg,
                      borderColor: theme.border,
                      color: theme.text,
                    }}
                  />
                  <span style={{ color: theme.textMuted }}>%</span>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-4 border-t" style={{ borderColor: theme.border }}>
            <p style={{ color: theme.textMuted }}>
              Total:{" "}
              <span
                style={{
                  color:
                    Object.values(courseWeightages).reduce((a, b) => a + b, 0) === 100
                      ? "#10B981"
                      : "#EF4444",
                }}
              >
                {Object.values(courseWeightages).reduce((a, b) => a + b, 0)}%
              </span>
            </p>
          </div>
        </div>
      )}

      {/* Canvas Assignment Linking (Instructor only) - NOT in student view */}
      {hasPermission(courseId, "Instructor") && !isStudentView && (
        <div
          className="rounded-lg p-6 border"
          style={{
            backgroundColor: theme.bgSecondary,
            borderColor: theme.border,
          }}
        >
          <div className="flex items-start gap-2 mb-4">
            <Link2 size={20} style={{ color: "#10B981" }} className="mt-0.5" />
            <div>
              <h2 className="mb-1" style={{ color: theme.text }}>
                Canvas Integration
              </h2>
              <p className="text-sm" style={{ color: theme.textMuted }}>
                Link assignments to Canvas for automatic grade syncing. Configure Canvas access token in Settings.
              </p>
            </div>
          </div>
          <div className="space-y-4">
            {modules
              .filter((module) => !module.isCourseInfo)
              .map((module) => (
                <div key={module.id}>
                  <h3 className="mb-2 text-sm" style={{ color: theme.textSecondary }}>
                    {module.name}
                  </h3>
                  <div className="space-y-2">
                    {module.assignments.map((assignment) => (
                      <div
                        key={assignment.id}
                        className="flex items-center justify-between py-2 px-3 rounded"
                        style={{ backgroundColor: theme.bg }}
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className="w-2 h-2 rounded-full flex-shrink-0"
                            style={{
                              backgroundColor: getTypeColor(assignment.type),
                            }}
                          />
                          <span style={{ color: theme.text }}>{assignment.name}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Select
                            value={assignment.canvasAssignmentId || "none"}
                            onValueChange={(value) => {
                              linkAssignmentToCanvas(courseId, module.id, assignment.id, value);
                            }}
                          >
                            <SelectTrigger 
                              className="w-[200px] h-8 text-xs border-gray-700 bg-[#2a2a2a] text-white"
                              style={{
                                borderColor: theme.border,
                                backgroundColor: theme.bg,
                              }}
                            >
                              <SelectValue placeholder="Link to Canvas..." />
                            </SelectTrigger>
                            <SelectContent className="bg-[#2a2a2a] border-gray-700 text-white">
                              <SelectItem value="none" className="text-white focus:bg-[#3a3a3a]">
                                Not linked
                              </SelectItem>
                              {canvasAssignments.map((ca) => (
                                <SelectItem 
                                  key={ca.id} 
                                  value={ca.id}
                                  className="text-white focus:bg-[#3a3a3a]"
                                >
                                  {ca.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          {assignment.canvasAssignmentId && assignment.canvasAssignmentId !== "none" && (
                            <Link2 size={14} style={{ color: "#10B981" }} />
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Student Grade Overview - Students Only OR Instructor in Student View */}
      {(!hasPermission(courseId, "Instructor") || isStudentView) && (
        <div
          className="rounded-lg p-6 border"
          style={{
            backgroundColor: theme.bgSecondary,
            borderColor: theme.border,
          }}
        >
          <h2 className="mb-4" style={{ color: theme.text }}>
            Your Grades
          </h2>
          <div className="mb-6">
            <p className="text-sm mb-2" style={{ color: theme.textMuted }}>
              Overall Grade
            </p>
            <p className="text-4xl" style={{ color: "#FFC627" }}>
              {finalGrade.toFixed(2)}%
            </p>
          </div>
          <div className="space-y-3">
            {Object.entries(typeScores).map(([type, scores]) => (
              <div key={type} className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2" style={{ color: theme.text }}>
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{
                        backgroundColor: getTypeColor(type),
                      }}
                    />
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </label>
                  <span style={{ color: theme.textMuted }}>
                    {scores.max > 0
                      ? `${((scores.earned / scores.max) * 100).toFixed(1)}%`
                      : "N/A"}{" "}
                    ({scores.earned}/{scores.max})
                  </span>
                </div>
                <div
                  className="h-2 rounded-full overflow-hidden"
                  style={{ backgroundColor: theme.bg }}
                >
                  <div
                    className="h-full transition-all"
                    style={{
                      width: scores.max > 0 ? `${(scores.earned / scores.max) * 100}%` : "0%",
                      backgroundColor: getTypeColor(type),
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Module and Assignment Breakdown - Students Only OR Instructor in Student View */}
      {(!hasPermission(courseId, "Instructor") || isStudentView) && (
        <div
          className="rounded-lg p-6 border"
          style={{
            backgroundColor: theme.bgSecondary,
            borderColor: theme.border,
          }}
        >
          <h2 className="mb-4" style={{ color: theme.text }}>
            Grade Breakdown by Module
          </h2>
          <div className="space-y-4">
            {modules
              .filter((module) => !module.isCourseInfo)
              .map((module) => {
                const moduleTotal = module.assignments.reduce(
                  (sum, a) => sum + (a.gradeMax || 0),
                  0
                );
                const moduleEarned = module.assignments.reduce(
                  (sum, a) => sum + (a.gradeEarned || 0),
                  0
                );
                const modulePercentage =
                  moduleTotal > 0 ? (moduleEarned / moduleTotal) * 100 : 0;

                return (
                  <div
                    key={module.id}
                    className="border rounded-lg p-4"
                    style={{ borderColor: theme.border }}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <h3 style={{ color: theme.text }}>{module.name}</h3>
                      <span style={{ color: "#FFC627" }}>
                        {modulePercentage.toFixed(1)}% ({moduleEarned}/{moduleTotal})
                      </span>
                    </div>
                    <div className="space-y-2">
                      {module.assignments.map((assignment) => (
                        <div
                          key={assignment.id}
                          className="flex items-center justify-between py-2 px-3 rounded"
                          style={{ backgroundColor: theme.bg }}
                        >
                          <div className="flex items-center gap-3">
                            <div
                              className="w-2 h-2 rounded-full flex-shrink-0"
                              style={{
                                backgroundColor: getTypeColor(assignment.type),
                              }}
                            />
                            <span style={{ color: theme.text }}>{assignment.name}</span>
                          </div>
                          <div className="flex items-center gap-4">
                            {assignment.gradeEarned !== undefined &&
                            assignment.gradeMax !== undefined ? (
                              <span style={{ color: theme.textSecondary }}>
                                {assignment.gradeEarned}/{assignment.gradeMax}{" "}
                                <span style={{ color: theme.textMuted }}>
                                  (
                                  {assignment.gradeMax > 0
                                    ? (
                                        (assignment.gradeEarned / assignment.gradeMax) *
                                        100
                                      ).toFixed(1)
                                    : 0}
                                  %)
                                </span>
                              </span>
                            ) : (
                              <span style={{ color: theme.textMuted }}>Not graded</span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}
    </div>
  );
}