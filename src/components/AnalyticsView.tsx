import { BarChart3 } from "lucide-react";
import { ScrollArea } from "./ui/scroll-area";

interface Assignment {
  id: string;
  name: string;
  type: "reading" | "quiz" | "video" | "coding";
  gradeEarned?: number;
  gradeMax?: number;
  completedBy?: number;
  totalStudents?: number;
}

interface Module {
  id: string;
  name: string;
  assignments: Assignment[];
  isCourseInfo?: boolean;
}

interface AnalyticsViewProps {
  theme: any;
  courseId: string;
  modules: Module[];
  totalStudents: number;
}

const assignmentTypeConfig = {
  reading: { color: "#3B82F6", label: "Reading" },
  quiz: { color: "#8B5CF6", label: "Quiz" },
  video: { color: "#10B981", label: "Video" },
  coding: { color: "#F59E0B", label: "Coding" },
};

export function AnalyticsView({ theme, courseId, modules, totalStudents }: AnalyticsViewProps) {
  // Filter out course info module
  const regularModules = modules.filter((m) => !m.isCourseInfo);

  // Calculate mock analytics data
  const getAnalyticsData = (assignment: Assignment) => {
    // Generate consistent mock data based on assignment ID
    const seed = parseInt(assignment.id) || Date.now();
    const completionRate = 0.5 + (seed % 40) / 100; // 50% - 90%
    const avgScore = 70 + (seed % 25); // 70 - 95

    const completed = Math.floor(totalStudents * completionRate);

    return {
      completed,
      total: totalStudents,
      averageScore: avgScore,
    };
  };

  return (
    <div
      className="h-full flex flex-col"
      style={{
        backgroundColor: theme.bg,
        color: theme.text,
      }}
    >
      {/* Header */}
      <div
        className="p-6 border-b flex-shrink-0"
        style={{ borderColor: theme.border }}
      >
        <div className="flex items-center gap-3">
          <div
            className="p-2 rounded"
            style={{ backgroundColor: theme.bgSecondary }}
          >
            <BarChart3 size={24} style={{ color: "#FFC627" }} />
          </div>
          <div>
            <h1 className="text-2xl" style={{ color: "#FFC627" }}>
              Course Analytics
            </h1>
            <p className="text-sm mt-1" style={{ color: theme.textMuted }}>
              Track student progress and performance across all assignments
            </p>
          </div>
        </div>
      </div>

      {/* Content */}
      <ScrollArea className="flex-1">
        <div className="p-6 space-y-6">
          {/* Overview Stats */}
          <div className="grid grid-cols-3 gap-4">
            <div
              className="p-4 rounded-lg border"
              style={{
                backgroundColor: theme.bgSecondary,
                borderColor: theme.border,
              }}
            >
              <p className="text-sm" style={{ color: theme.textMuted }}>
                Total Students
              </p>
              <p className="text-3xl mt-2" style={{ color: "#FFC627" }}>
                {totalStudents}
              </p>
            </div>
            <div
              className="p-4 rounded-lg border"
              style={{
                backgroundColor: theme.bgSecondary,
                borderColor: theme.border,
              }}
            >
              <p className="text-sm" style={{ color: theme.textMuted }}>
                Total Assignments
              </p>
              <p className="text-3xl mt-2" style={{ color: "#FFC627" }}>
                {regularModules.reduce((sum, m) => sum + m.assignments.length, 0)}
              </p>
            </div>
            <div
              className="p-4 rounded-lg border"
              style={{
                backgroundColor: theme.bgSecondary,
                borderColor: theme.border,
              }}
            >
              <p className="text-sm" style={{ color: theme.textMuted }}>
                Average Completion
              </p>
              <p className="text-3xl mt-2" style={{ color: "#FFC627" }}>
                {Math.round(
                  regularModules.reduce((sum, m) => {
                    return (
                      sum +
                      m.assignments.reduce((aSum, a) => {
                        const data = getAnalyticsData(a);
                        return aSum + (data.completed / data.total) * 100;
                      }, 0)
                    );
                  }, 0) /
                    Math.max(
                      1,
                      regularModules.reduce((sum, m) => sum + m.assignments.length, 0)
                    )
                )}
                %
              </p>
            </div>
          </div>

          {/* Assignment Analytics by Module */}
          {regularModules.map((module) => (
            <div
              key={module.id}
              className="rounded-lg border p-6"
              style={{
                backgroundColor: theme.bgSecondary,
                borderColor: theme.border,
              }}
            >
              <h2 className="mb-4" style={{ color: theme.text }}>
                {module.name}
              </h2>
              <div className="space-y-3">
                {module.assignments.length === 0 ? (
                  <p className="text-sm italic" style={{ color: theme.textMuted }}>
                    No assignments in this module
                  </p>
                ) : (
                  module.assignments.map((assignment) => {
                    const analytics = getAnalyticsData(assignment);
                    const completionPercentage = Math.round(
                      (analytics.completed / analytics.total) * 100
                    );
                    const config = assignmentTypeConfig[assignment.type];

                    return (
                      <div
                        key={assignment.id}
                        className="p-4 rounded border"
                        style={{
                          backgroundColor: theme.bg,
                          borderColor: theme.border,
                        }}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex items-start gap-3 flex-1">
                            <div
                              className="w-3 h-3 rounded-full mt-1 flex-shrink-0"
                              style={{ backgroundColor: config.color }}
                            />
                            <div className="flex-1">
                              <h3 style={{ color: theme.text }}>
                                {assignment.name}
                              </h3>
                              <p
                                className="text-xs mt-1"
                                style={{ color: theme.textMuted }}
                              >
                                {config.label}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="flex items-baseline gap-2">
                              <span
                                className="text-2xl"
                                style={{ color: "#FFC627" }}
                              >
                                {analytics.averageScore}%
                              </span>
                              <span
                                className="text-sm"
                                style={{ color: theme.textMuted }}
                              >
                                avg
                              </span>
                            </div>
                            <p
                              className="text-sm mt-1"
                              style={{ color: theme.textSecondary }}
                            >
                              {analytics.completed} / {analytics.total} students
                            </p>
                          </div>
                        </div>

                        {/* Progress Bar */}
                        <div className="mt-3">
                          <div
                            className="h-2 rounded-full overflow-hidden"
                            style={{ backgroundColor: theme.bgTertiary }}
                          >
                            <div
                              className="h-full transition-all duration-300"
                              style={{
                                width: `${completionPercentage}%`,
                                backgroundColor: "#FFC627",
                              }}
                            />
                          </div>
                          <p
                            className="text-xs mt-1"
                            style={{ color: theme.textMuted }}
                          >
                            {completionPercentage}% completion rate
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          ))}

          {regularModules.length === 0 && (
            <div className="text-center py-12">
              <BarChart3
                size={48}
                style={{ color: theme.textMuted, margin: "0 auto" }}
              />
              <p className="mt-4" style={{ color: theme.textMuted }}>
                No modules or assignments yet
              </p>
              <p className="text-sm mt-2" style={{ color: theme.textMuted }}>
                Create modules and add assignments to see analytics
              </p>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
