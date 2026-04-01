import { useState, useEffect } from "react";
import { Resizable } from "re-resizable";
import { DndWrapper } from "./components/DndWrapper";
import { CourseBar } from "./components/CourseBar";
import { LeftSidebar } from "./components/LeftSidebar";
import { RightSidebar } from "./components/RightSidebar";
import { ProfileSection } from "./components/ProfileSection";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "./components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "./components/ui/alert-dialog";
import { Checkbox } from "./components/ui/checkbox";
import { toast } from "sonner@2.0.3";
import { Toaster } from "./components/ui/sonner";
import { Button } from "./components/ui/button";
import { Input } from "./components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./components/ui/select";
import { Calendar } from "./components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "./components/ui/popover";
import { CalendarIcon, Edit2, Clock, CheckCircle2, Circle, Loader, Award, Calendar as CalendarLucide, GraduationCap, User, Crown, Trash2, Search, UserPlus, Link2, RefreshCw, CheckCircle, XCircle, Copy, Info, FileText, Bell } from "lucide-react";
import { GradesView } from "./components/GradesView";
import { AnalyticsView } from "./components/AnalyticsView";
import { SettingsView } from "./components/SettingsView";

/**
 * ENHANCED GRADES & CANVAS INTEGRATION
 * 
 * New Features:
 * - Detailed grade breakdown by module and assignment
 * - Canvas LMS integration with grade passback
 * - Course color customization in settings
 * - Per-assignment Canvas sync control
 */

type AssignmentType = "reading" | "quiz" | "video" | "coding" | "syllabus" | "grades" | "announcements" | "external" | "analytics";
type AssignmentStatus = "not-started" | "in-progress" | "done";

interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
}

interface Assignment {
  id: string;
  name: string;
  type: AssignmentType;
  dueDate?: Date;
  status: AssignmentStatus;
  grade?: string;
  gradeEarned?: number;
  gradeMax?: number;
  maxGrade?: number; // Maximum points for the assignment
  completed?: boolean; // Whether the assignment has been submitted
  submittedDate?: Date; // When the assignment was submitted
  canvasAssignmentId?: string; // Linked Canvas assignment ID
  quizQuestions?: QuizQuestion[]; // Questions for quiz assignments
}

interface Module {
  id: string;
  name: string;
  assignments: Assignment[];
  collapsed: boolean;
  isCourseInfo?: boolean;
  moduleWeightage?: number; // New field for module-specific weightage
}

interface Course {
  id: string;
  name: string;
  color: string;
  initials: string;
  canvasAccessToken?: string; // New field for Canvas integration
}

interface CourseModules {
  [courseId: string]: Module[];
}

type CenterView = 
  | { type: "assignment"; data: { assignment: Assignment; moduleName: string; courseId: string } }
  | { type: "people"; courseId: string }
  | { type: "settings"; courseId: string }
  | { type: "create-module"; courseId: string }
  | { type: "syllabus"; courseId: string }
  | { type: "announcements"; courseId: string }
  | { type: "grades"; courseId: string }
  | { type: "analytics"; courseId: string }
  | { type: "quiz-taking"; data: { assignment: Assignment; moduleName: string; courseId: string } }
  | { type: "quiz-creation"; data: { assignment: Assignment; moduleName: string; courseId: string; moduleId: string } }
  | null;

/**
 * ROLE-BASED ACCESS CONTROL SYSTEM
 * 
 * Permission Hierarchy (from highest to lowest):
 * 
 * 1. INSTRUCTOR (Owner) - Full control
 *    ✓ Create/delete modules and assignments
 *    ✓ Edit grades
 *    ✓ Manage members (add, remove)
 *    ✓ Transfer ownership
 *    ✓ Reorder modules and assignments
 * 
 * 2. STUDENT - View and participate
 *    ✓ View content
 *    ✓ Complete assignments
 *    ✗ Cannot edit or create content
 * 
 * Note: Users must have a role in a course to view its content.
 *       When creating a course, you automatically become the instructor.
 */

// Role hierarchy for permission checks
const ROLE_HIERARCHY = {
  "Instructor": 2,
  "Student": 1,
  "None": 0,
} as const;

type UserRole = keyof typeof ROLE_HIERARCHY;

export default function App() {
  const [leftSidebarWidth, setLeftSidebarWidth] = useState(320);
  const [selectedCourseId, setSelectedCourseId] = useState<string>("1");
  const [selectedAssignment, setSelectedAssignment] = useState<{
    assignment: Assignment;
    moduleName: string;
    courseId: string;
    moduleId: string;
  } | null>(null);
  const [centerView, setCenterView] = useState<CenterView>(null);
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [isStudentView, setIsStudentView] = useState(false);
  
  // Current logged-in user profile
  const [currentUser, setCurrentUser] = useState({
    id: "current-user",
    name: "John Doe",
    email: "jdoe@asu.edu",
    initials: "JD",
    color: "#8C1D40"
  });
  
  const currentUserId = currentUser.id;
  
  // People management - per course
  const [courseMembers, setCourseMembers] = useState<Record<string, Array<{
    id: string;
    name: string;
    email: string;
    initials: string;
    role: string;
    color: string;
    isOwner?: boolean;
  }>>>({
    "1": [
      { id: "current-user", name: "John Doe", email: "jdoe@asu.edu", initials: "JD", role: "Instructor", color: "#8C1D40", isOwner: true },
      { id: "2", name: "Kaustubh Negi", email: "knegi2@asu.edu", initials: "KN", role: "Student", color: "#FFC627" },
      { id: "3", name: "Cathy", email: "chvo1@asu.edu", initials: "Ca", role: "Student", color: "#C084FC" },
      { id: "4", name: "Emily Rodriguez", email: "emily.r@asu.edu", initials: "ER", role: "Student", color: "#F59E0B" },
      { id: "5", name: "Michael Chen", email: "m.chen@asu.edu", initials: "MC", role: "Student", color: "#3B82F6" },
      { id: "6", name: "Jessica Williams", email: "j.williams@asu.edu", initials: "JW", role: "Student", color: "#EC4899" },
      { id: "7", name: "David Kim", email: "david.kim@asu.edu", initials: "DK", role: "Student", color: "#10B981" },
    ],
    "2": [
      { id: "current-user", name: "John Doe", email: "jdoe@asu.edu", initials: "JD", role: "Instructor", color: "#8C1D40", isOwner: true },
      { id: "8", name: "Alex Turner", email: "aturner@asu.edu", initials: "AT", role: "Student", color: "#FFC627" },
      { id: "9", name: "Sam Lee", email: "slee@asu.edu", initials: "SL", role: "Student", color: "#3B82F6" },
    ],
    "3": [
      { id: "current-user", name: "John Doe", email: "jdoe@asu.edu", initials: "JD", role: "Instructor", color: "#8C1D40", isOwner: true },
      { id: "11", name: "Nina Patel", email: "npatel@asu.edu", initials: "NP", role: "Student", color: "#FFC627" },
    ],
  });
  
  const [memberSearchQuery, setMemberSearchQuery] = useState("");
  const [roleChangeDialog, setRoleChangeDialog] = useState<{
    open: boolean;
    personId: string;
    personName: string;
    oldRole: string;
    newRole: string;
  } | null>(null);
  const [removeMemberDialog, setRemoveMemberDialog] = useState<{
    open: boolean;
    personId: string;
    personName: string;
  } | null>(null);
  const [transferOwnershipDialog, setTransferOwnershipDialog] = useState<{
    open: boolean;
    personId: string;
    personName: string;
  } | null>(null);
  const [addMemberDialog, setAddMemberDialog] = useState({
    open: false,
    email: "",
    name: "",
    role: "Student"
  });

  const [newMember, setNewMember] = useState({
    name: "",
    email: "",
    role: "Student"
  });
  
  // Canvas Integration State (per course)
  const [courseCanvasSettings, setCourseCanvasSettings] = useState<Record<string, {
    accessToken: string;
    webhookUrl: string;
    connected: boolean;
    lastSync: Date | null;
    syncing: boolean;
    syncSettings: {
      syncAssignments: boolean;
      syncGrades: boolean;
      syncAnnouncements: boolean;
      syncCalendar: boolean;
    };
  }>>({
    "1": {
      accessToken: "",
      webhookUrl: "https://asu-planner.app/webhook/canvas",
      connected: false,
      lastSync: null,
      syncing: false,
      syncSettings: {
        syncAssignments: true,
        syncGrades: true,
        syncAnnouncements: false,
        syncCalendar: true,
      }
    },
    "2": {
      accessToken: "",
      webhookUrl: "https://asu-planner.app/webhook/canvas",
      connected: false,
      lastSync: null,
      syncing: false,
      syncSettings: {
        syncAssignments: true,
        syncGrades: true,
        syncAnnouncements: false,
        syncCalendar: true,
      }
    },
    "3": {
      accessToken: "",
      webhookUrl: "https://asu-planner.app/webhook/canvas",
      connected: false,
      lastSync: null,
      syncing: false,
      syncSettings: {
        syncAssignments: true,
        syncGrades: true,
        syncAnnouncements: false,
        syncCalendar: true,
      }
    }
  });
  
  // Quiz state
  const [quizState, setQuizState] = useState<{
    questions: Array<{
      id: string;
      question: string;
      options: string[];
      correctAnswer: number;
    }>;
    answers: Record<string, number>;
    submitted: boolean;
    score: number | null;
  }>({
    questions: [],
    answers: {},
    submitted: false,
    score: null,
  });

  // Quiz creation state (for instructors)
  const [quizCreationState, setQuizCreationState] = useState<{
    questions: Array<{
      id: string;
      question: string;
      options: string[];
      correctAnswer: number;
    }>;
  }>({
    questions: [],
  });
  
  // Apply dark mode class to document element
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);
  
  const [courses, setCourses] = useState<Course[]>([
    { id: "1", name: "CSE 110", color: "#3B82F6", initials: "CS" },
    { id: "2", name: "MAT 265", color: "#EC4899", initials: "MA" },
    { id: "3", name: "ENG 101", color: "#8B5CF6", initials: "EN" },
  ]);
  
  // Store modules per course
  const [courseModules, setCourseModules] = useState<CourseModules>({
    "1": [
      {
        id: "course-info-1",
        name: "Course Info",
        collapsed: false,
        isCourseInfo: true,
        assignments: [
          { id: "ci-syllabus-1", name: "Syllabus", type: "syllabus", status: "not-started" },
          { id: "ci-grades-1", name: "Grades", type: "grades", status: "not-started" },
          { id: "ci-announcements-1", name: "Announcements", type: "announcements", status: "not-started" },
        ],
      },
      {
        id: "1",
        name: "Introduction",
        collapsed: false,
        assignments: [
          { id: "a1", name: "Course Overview", type: "video", status: "done", gradeEarned: 10, gradeMax: 10, maxGrade: 10, completed: true, submittedDate: new Date(2025, 9, 25), canvasAssignmentId: "canvas-101" },
          { id: "a2", name: "Syllabus", type: "reading", status: "done", gradeEarned: 15, gradeMax: 20, maxGrade: 20, completed: true, submittedDate: new Date(2025, 9, 24) },
        ],
      },
      {
        id: "2",
        name: "Week 1",
        collapsed: false,
        assignments: [
          { id: "a3", name: "Chapter 1 Reading", type: "reading", status: "done", dueDate: new Date(2025, 9, 28), gradeEarned: 18, gradeMax: 20, maxGrade: 20, completed: true, submittedDate: new Date(2025, 9, 27), canvasAssignmentId: "canvas-201" },
          { 
            id: "a4", 
            name: "Intro Quiz", 
            type: "quiz", 
            status: "done", 
            dueDate: new Date(2025, 9, 30), 
            gradeEarned: 85, 
            gradeMax: 100, 
            maxGrade: 100, 
            grade: "85%",
            completed: true, 
            submittedDate: new Date(2025, 9, 29), 
            canvasAssignmentId: "canvas-202",
            quizQuestions: [
              {
                id: "q1",
                question: "What is the primary purpose of this course?",
                options: [
                  "To learn programming fundamentals",
                  "To study advanced mathematics",
                  "To explore web development",
                  "To understand database design"
                ],
                correctAnswer: 0
              },
              {
                id: "q2",
                question: "Which programming language will we use?",
                options: [
                  "Python",
                  "Java",
                  "C++",
                  "JavaScript"
                ],
                correctAnswer: 1
              },
              {
                id: "q3",
                question: "How many assignments are there in total?",
                options: [
                  "5 assignments",
                  "10 assignments",
                  "15 assignments",
                  "20 assignments"
                ],
                correctAnswer: 1
              }
            ]
          },
          { id: "a5", name: "Setup Tutorial", type: "video", status: "in-progress", gradeEarned: 8, gradeMax: 10, maxGrade: 10, completed: false },
          { id: "a6", name: "Week 1 Quiz", type: "quiz", status: "not-started", maxGrade: 100 },
          { id: "a10", name: "First Coding Assignment", type: "coding", status: "done", gradeEarned: 45, gradeMax: 50, maxGrade: 50, completed: true, submittedDate: new Date(2025, 10, 1), canvasAssignmentId: "canvas-203" },
        ],
      },
    ],
    "2": [
      {
        id: "course-info-2",
        name: "Course Info",
        collapsed: false,
        isCourseInfo: true,
        assignments: [
          { id: "ci-syllabus-2", name: "Syllabus", type: "syllabus", status: "not-started" },
          { id: "ci-grades-2", name: "Grades", type: "grades", status: "not-started" },
          { id: "ci-announcements-2", name: "Announcements", type: "announcements", status: "not-started" },
        ],
      },
      {
        id: "3",
        name: "Calculus Basics",
        collapsed: false,
        assignments: [
          { id: "a6", name: "Limits Overview", type: "reading", status: "done", gradeEarned: 25, gradeMax: 30, maxGrade: 30, completed: true, submittedDate: new Date(2025, 9, 20), canvasAssignmentId: "canvas-301" },
          { id: "a7", name: "Practice Problems", type: "quiz", status: "done", gradeEarned: 90, gradeMax: 100, maxGrade: 100, completed: true, submittedDate: new Date(2025, 9, 22), canvasAssignmentId: "canvas-302" },
          { id: "a11", name: "Derivatives Video", type: "video", status: "not-started", maxGrade: 10, completed: false },
          { id: "a12", name: "Problem Set 1", type: "coding", status: "in-progress", gradeEarned: 35, gradeMax: 50, maxGrade: 50, completed: false },
        ],
      },
    ],
    "3": [
      {
        id: "course-info-3",
        name: "Course Info",
        collapsed: false,
        isCourseInfo: true,
        assignments: [
          { id: "ci-syllabus-3", name: "Syllabus", type: "syllabus", status: "not-started" },
          { id: "ci-grades-3", name: "Grades", type: "grades", status: "not-started" },
          { id: "ci-announcements-3", name: "Announcements", type: "announcements", status: "not-started" },
        ],
      },
      {
        id: "4",
        name: "Writing Fundamentals",
        collapsed: false,
        assignments: [
          { id: "a8", name: "Essay Structure", type: "reading", status: "done", gradeEarned: 40, gradeMax: 50, maxGrade: 50, completed: true, submittedDate: new Date(2025, 9, 18), canvasAssignmentId: "canvas-401" },
          { id: "a9", name: "Grammar Quiz", type: "quiz", status: "done", gradeEarned: 95, gradeMax: 100, maxGrade: 100, completed: true, submittedDate: new Date(2025, 9, 19), canvasAssignmentId: "canvas-402" },
          { id: "a13", name: "Writing Lecture", type: "video", status: "done", gradeEarned: 10, gradeMax: 10 },
        ],
      },
    ],
  });

  // Announcements per course
  const [courseAnnouncements, setCourseAnnouncements] = useState<Record<string, Array<{
    id: string;
    title: string;
    content: string;
    authorName: string;
    authorInitials: string;
    authorColor: string;
    timestamp: Date;
  }>>>({
    "1": [
      {
        id: "ann1",
        title: "Welcome to the Course!",
        content: "Hello everyone! Welcome to CSE 110. I'm excited to have you all here. Please review the syllabus and let me know if you have any questions.",
        authorName: "John Doe",
        authorInitials: "JD",
        authorColor: "#8C1D40",
        timestamp: new Date(2025, 10, 6),
      },
      {
        id: "ann2",
        title: "First Assignment Posted",
        content: "The first assignment has been posted in the modules section. Please complete it by the due date.",
        authorName: "John Doe",
        authorInitials: "JD",
        authorColor: "#8C1D40",
        timestamp: new Date(2025, 10, 4),
      },
    ],
    "2": [],
    "3": [],
  });

  // Assignment type weightages per course (for grade calculation)
  const [courseWeightages, setCourseWeightages] = useState<Record<string, {
    reading: number;
    quiz: number;
    video: number;
    coding: number;
  }>>({
    "1": { reading: 20, quiz: 30, video: 20, coding: 30 },
    "2": { reading: 25, quiz: 35, video: 15, coding: 25 },
    "3": { reading: 30, quiz: 40, video: 20, coding: 10 },
  });

  // Syllabus per course
  const [courseSyllabus, setCourseSyllabus] = useState<Record<string, string>>({
    "1": "# CSE 110 - Introduction to Computer Science\n\n## Course Description\nThis course provides a comprehensive introduction to computer science fundamentals.\n\n## Grading Policy\n- Reading: 20%\n- Quizzes: 30%\n- Videos: 20%\n- Coding: 30%\n\n## Course Schedule\nWeek 1: Introduction\nWeek 2-4: Programming Basics\nWeek 5-8: Data Structures",
    "2": "# MAT 265 - Calculus I\n\n## Course Overview\nIntroduction to differential and integral calculus.",
    "3": "# ENG 101 - English Composition\n\n## Course Description\nDevelop writing and critical thinking skills.",
  });

  // State for editing syllabus
  const [editingSyllabus, setEditingSyllabus] = useState(false);
  const [syllabusEditContent, setSyllabusEditContent] = useState("");

  // State for creating announcements
  const [newAnnouncement, setNewAnnouncement] = useState({ title: "", content: "" });

  const theme = {
    bg: isDarkMode ? "#1a1a1a" : "#ffffff",
    bgSecondary: isDarkMode ? "#2a2a2a" : "#f5f5f5",
    bgTertiary: isDarkMode ? "#0f0f0f" : "#e5e5e5",
    text: isDarkMode ? "#ffffff" : "#000000",
    textSecondary: isDarkMode ? "#d1d5db" : "#4b5563",
    textMuted: isDarkMode ? "#9ca3af" : "#6b7280",
    border: isDarkMode ? "#374151" : "#d1d5db",
  };

  const updateCourseModules = (courseId: string, modules: Module[]) => {
    setCourseModules({
      ...courseModules,
      [courseId]: modules,
    });
  };

  const updateAssignment = (assignmentId: string, updates: Partial<Assignment>) => {
    if (!selectedAssignment) return;
    
    const updatedModules = currentModules.map(module => ({
      ...module,
      assignments: module.assignments.map(assignment =>
        assignment.id === assignmentId
          ? { ...assignment, ...updates }
          : assignment
      ),
    }));
    
    updateCourseModules(selectedAssignment.courseId, updatedModules);
    
    // Update the selected assignment state
    const updatedModule = updatedModules.find(m => 
      m.assignments.some(a => a.id === assignmentId)
    );
    const updatedAssignment = updatedModule?.assignments.find(a => a.id === assignmentId);
    if (updatedAssignment) {
      setSelectedAssignment({
        ...selectedAssignment,
        assignment: updatedAssignment,
      });
    }
  };

  const toggleTask = (assignmentId: string) => {
    // Find the assignment across all courses and modules
    Object.entries(courseModules).forEach(([courseId, modules]) => {
      modules.forEach(module => {
        const assignment = module.assignments.find(a => a.id === assignmentId);
        if (assignment) {
          const updatedModules = modules.map(m => ({
            ...m,
            assignments: m.assignments.map(a =>
              a.id === assignmentId
                ? { ...a, status: a.status === "done" ? "not-started" : "done" as AssignmentStatus }
                : a
            ),
          }));
          
          updateCourseModules(courseId, updatedModules);
        }
      });
    });
  };

  // Helper function to get role icon and color
  const getRoleIcon = (role: string) => {
    switch (role) {
      case "Instructor":
        return { icon: GraduationCap, color: "#8C1D40" };
      case "Student":
        return { icon: User, color: "#3B82F6" };
      default:
        return { icon: User, color: "#3B82F6" };
    }
  };

  const handleRoleChange = (personId: string, newRole: string) => {
    const members = courseMembers[selectedCourseId] || [];
    const person = members.find(p => p.id === personId);
    if (!person || person.role === newRole) return;

    setRoleChangeDialog({
      open: true,
      personId,
      personName: person.name,
      oldRole: person.role,
      newRole,
    });
  };

  const confirmRoleChange = () => {
    if (!roleChangeDialog) return;

    setCourseMembers(prev => ({
      ...prev,
      [selectedCourseId]: (prev[selectedCourseId] || []).map(person => 
        person.id === roleChangeDialog.personId 
          ? { ...person, role: roleChangeDialog.newRole }
          : person
      )
    }));
    setRoleChangeDialog(null);
  };

  const handleRemoveMember = (personId: string, personName: string) => {
    setRemoveMemberDialog({
      open: true,
      personId,
      personName,
    });
  };

  const confirmRemoveMember = () => {
    if (!removeMemberDialog) return;

    setCourseMembers(prev => ({
      ...prev,
      [selectedCourseId]: (prev[selectedCourseId] || []).filter(person => 
        person.id !== removeMemberDialog.personId
      )
    }));
    setRemoveMemberDialog(null);
  };

  const handleTransferOwnership = (personId: string, personName: string) => {
    setTransferOwnershipDialog({
      open: true,
      personId,
      personName,
    });
  };

  const handleAddMember = () => {
    if (!addMemberDialog.email.trim()) {
      toast.error("Please enter an email address");
      return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(addMemberDialog.email)) {
      toast.error("Please enter a valid email address");
      return;
    }

    // Check if member already exists
    const members = courseMembers[selectedCourseId] || [];
    if (members.some(m => m.email.toLowerCase() === addMemberDialog.email.toLowerCase())) {
      toast.error("This member is already in the course");
      return;
    }

    // Generate initials from name or email
    const getInitials = (name: string, email: string): string => {
      if (name.trim()) {
        const words = name.trim().split(/\s+/);
        if (words.length >= 2) {
          return (words[0][0] + words[1][0]).toUpperCase();
        }
        return name.substring(0, 2).toUpperCase();
      }
      return email.substring(0, 2).toUpperCase();
    };

    // Generate random color
    const colors = ["#3B82F6", "#8B5CF6", "#EC4899", "#10B981", "#F59E0B", "#EF4444", "#06B6D4"];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];

    const newMember = {
      id: Date.now().toString(),
      name: addMemberDialog.name.trim() || addMemberDialog.email.split('@')[0],
      email: addMemberDialog.email.toLowerCase(),
      initials: getInitials(addMemberDialog.name, addMemberDialog.email),
      role: addMemberDialog.role,
      color: randomColor,
      isOwner: false
    };

    setCourseMembers(prev => ({
      ...prev,
      [selectedCourseId]: [...(prev[selectedCourseId] || []), newMember]
    }));

    toast.success(`${newMember.name} added to the course as ${addMemberDialog.role}`);
    
    // Reset dialog
    setAddMemberDialog({
      open: false,
      email: "",
      name: "",
      role: "Student"
    });
  };

  const handleLeaveGroup = () => {
    const courseName = selectedCourse?.name || "this course";
    const isCurrentUserOwner = isOwner(selectedCourseId);
    
    if (isCurrentUserOwner) {
      toast.error("Course owners cannot leave. Please transfer ownership first.");
      return;
    }

    // Show confirmation dialog
    if (window.confirm(`Are you sure you want to leave ${courseName}? This action cannot be undone.`)) {
      // Remove current user from course members
      setCourseMembers(prev => ({
        ...prev,
        [selectedCourseId]: (prev[selectedCourseId] || []).filter(member => member.id !== currentUserId)
      }));

      // Switch to first available course or reset if no courses left
      const remainingCourses = courses.filter(c => {
        const members = courseMembers[c.id] || [];
        return members.some(m => m.id === currentUserId) || c.id !== selectedCourseId;
      });

      if (remainingCourses.length > 0) {
        setSelectedCourseId(remainingCourses[0].id);
      } else {
        setSelectedCourseId(courses[0]?.id || "");
      }

      setCenterView(null);
      toast.success(`You have left ${courseName}`);
    }
  };

  const confirmTransferOwnership = () => {
    if (!transferOwnershipDialog) return;

    setCourseMembers(prev => ({
      ...prev,
      [selectedCourseId]: (prev[selectedCourseId] || []).map(person => ({
        ...person,
        isOwner: person.id === transferOwnershipDialog.personId
      }))
    }));
    setTransferOwnershipDialog(null);
  };

  const handleCanvasConnect = (courseId: string) => {
    const settings = courseCanvasSettings[courseId];
    if (settings?.accessToken.trim()) {
      // Simulate connection to Canvas API
      setCourseCanvasSettings(prev => ({
        ...prev,
        [courseId]: {
          ...prev[courseId],
          connected: true,
          lastSync: new Date(),
        }
      }));
      toast.success("Connected to Canvas successfully!");
    }
  };

  const handleCanvasDisconnect = (courseId: string) => {
    setCourseCanvasSettings(prev => ({
      ...prev,
      [courseId]: {
        ...prev[courseId],
        accessToken: "",
        connected: false,
        lastSync: null,
      }
    }));
    toast.success("Disconnected from Canvas");
  };

  const handleCanvasSync = (courseId: string) => {
    const settings = courseCanvasSettings[courseId];
    if (!settings?.connected) return;
    
    setCourseCanvasSettings(prev => ({
      ...prev,
      [courseId]: {
        ...prev[courseId],
        syncing: true,
      }
    }));
    
    // Simulate API sync
    setTimeout(() => {
      setCourseCanvasSettings(prev => ({
        ...prev,
        [courseId]: {
          ...prev[courseId],
          lastSync: new Date(),
          syncing: false,
        }
      }));
      toast.success("Canvas sync completed!");
    }, 2000);
  };

  const updateCourseCanvasToken = (courseId: string, token: string) => {
    setCourseCanvasSettings(prev => ({
      ...prev,
      [courseId]: {
        ...prev[courseId],
        accessToken: token,
      }
    }));
  };

  const toggleAssignmentCanvasPassback = (courseId: string, moduleId: string, assignmentId: string) => {
    const modules = courseModules[courseId] || [];
    let assignmentName = "";
    let newPassbackState = false;
    
    const updatedModules = modules.map(module => {
      if (module.id === moduleId) {
        return {
          ...module,
          assignments: module.assignments.map(assignment => {
            if (assignment.id === assignmentId) {
              assignmentName = assignment.name;
              newPassbackState = !assignment.canvasPassback;
              return { ...assignment, canvasPassback: newPassbackState };
            }
            return assignment;
          })
        };
      }
      return module;
    });
    
    updateCourseModules(courseId, updatedModules);
    
    // Show notification
    if (newPassbackState) {
      toast.success(`"${assignmentName}" will sync to Canvas`);
    } else {
      toast.info(`"${assignmentName}" will not sync to Canvas`);
    }
  };

  const linkAssignmentToCanvas = (courseId: string, moduleId: string, assignmentId: string, canvasAssignmentId: string) => {
    const modules = courseModules[courseId] || [];
    let assignmentName = "";
    
    const updatedModules = modules.map(module => {
      if (module.id === moduleId) {
        return {
          ...module,
          assignments: module.assignments.map(assignment => {
            if (assignment.id === assignmentId) {
              assignmentName = assignment.name;
              // If "none" is selected, remove the link, otherwise set it
              return { 
                ...assignment, 
                canvasAssignmentId: canvasAssignmentId === "none" ? undefined : canvasAssignmentId 
              };
            }
            return assignment;
          })
        };
      }
      return module;
    });
    
    updateCourseModules(courseId, updatedModules);
    
    // Show notification
    if (canvasAssignmentId === "none") {
      toast.info(`"${assignmentName}" unlinked from Canvas`);
    } else {
      toast.success(`"${assignmentName}" linked to Canvas`);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard!");
  };

  // Permission system
  const getCurrentUserRole = (courseId: string): UserRole => {
    const members = courseMembers[courseId] || [];
    const currentMember = members.find(m => m.id === currentUserId);
    return (currentMember?.role as UserRole) || "None";
  };

  const hasPermission = (courseId: string, requiredRole: UserRole): boolean => {
    const userRole = getCurrentUserRole(courseId);
    return ROLE_HIERARCHY[userRole] >= ROLE_HIERARCHY[requiredRole];
  };

  const canCreateModule = (courseId: string) => hasPermission(courseId, "Instructor");
  const canDeleteModule = (courseId: string) => hasPermission(courseId, "Instructor");
  const canCreateAssignment = (courseId: string) => hasPermission(courseId, "Instructor");
  const canDeleteAssignment = (courseId: string) => hasPermission(courseId, "Instructor");
  const canEditGrades = (courseId: string) => hasPermission(courseId, "Instructor");
  const canManageMembers = (courseId: string) => hasPermission(courseId, "Instructor");
  const canViewContent = (courseId: string) => hasPermission(courseId, "Student");
  const canSubmitAssignments = (courseId: string) => hasPermission(courseId, "Student");
  const canReorderModules = (courseId: string) => hasPermission(courseId, "Instructor");
  const canReorderAssignments = (courseId: string) => hasPermission(courseId, "Instructor");
  
  // Owner-specific permissions (Instructors have all owner privileges)
  const isOwner = (courseId: string): boolean => {
    const members = courseMembers[courseId] || [];
    const currentMember = members.find(m => m.id === currentUserId);
    // Instructors have all owner privileges
    return currentMember?.isOwner || currentMember?.role === "Instructor" || false;
  };
  
  const canChangeRoles = (courseId: string) => isOwner(courseId);
  const canAddMembers = (courseId: string) => hasPermission(courseId, "Instructor");
  const canRemoveMembers = (courseId: string) => isOwner(courseId);
  const canTransferOwnership = (courseId: string) => isOwner(courseId);

  const updateCourseColor = (courseId: string, newColor: string) => {
    setCourses(courses.map(course => 
      course.id === courseId ? { ...course, color: newColor } : course
    ));
  };

  const handleCourseCreate = (newCourse: Course) => {
    setCourses([...courses, newCourse]);
    
    // Automatically add current user as owner/instructor
    setCourseMembers(prev => ({
      ...prev,
      [newCourse.id]: [{
        id: currentUser.id,
        name: currentUser.name,
        email: currentUser.email,
        initials: currentUser.initials,
        role: "Instructor",
        color: currentUser.color,
        isOwner: true
      }]
    }));
    
    // Initialize modules with Course Info for new course
    setCourseModules(prev => ({
      ...prev,
      [newCourse.id]: [
        {
          id: `course-info-${newCourse.id}`,
          name: "Course Info",
          collapsed: false,
          isCourseInfo: true,
          assignments: [
            { id: `ci-syllabus-${newCourse.id}`, name: "Syllabus", type: "syllabus", status: "not-started" },
            { id: `ci-grades-${newCourse.id}`, name: "Grades", type: "grades", status: "not-started" },
            { id: `ci-announcements-${newCourse.id}`, name: "Announcements", type: "announcements", status: "not-started" },
          ],
        }
      ]
    }));

    // Initialize empty announcements
    setCourseAnnouncements(prev => ({
      ...prev,
      [newCourse.id]: []
    }));

    // Initialize default syllabus
    setCourseSyllabus(prev => ({
      ...prev,
      [newCourse.id]: `# ${newCourse.name}\n\n## Course Description\nWelcome to ${newCourse.name}!\n\n## Grading Policy\nDetails coming soon...`
    }));

    // Initialize default weightages
    setCourseWeightages(prev => ({
      ...prev,
      [newCourse.id]: { reading: 25, quiz: 25, video: 25, coding: 25 }
    }));

    // Initialize Canvas settings for new course
    setCourseCanvasSettings(prev => ({
      ...prev,
      [newCourse.id]: {
        accessToken: "",
        webhookUrl: "https://asu-planner.app/webhook/canvas",
        connected: false,
        lastSync: null,
        syncing: false,
        syncSettings: {
          syncAssignments: true,
          syncGrades: true,
          syncAnnouncements: false,
          syncCalendar: true,
        }
      }
    }));
  };

  // Handle announcement creation
  const handleCreateAnnouncement = () => {
    if (!newAnnouncement.title.trim() || !newAnnouncement.content.trim()) {
      toast.error("Please enter both title and content");
      return;
    }

    const currentMember = courseMembers[selectedCourseId]?.find(m => m.id === currentUserId);
    
    const announcement = {
      id: `ann${Date.now()}`,
      title: newAnnouncement.title,
      content: newAnnouncement.content,
      authorName: currentMember?.name || currentUser.name,
      authorInitials: currentMember?.initials || currentUser.initials,
      authorColor: currentMember?.color || currentUser.color,
      timestamp: new Date(),
    };

    setCourseAnnouncements(prev => ({
      ...prev,
      [selectedCourseId]: [announcement, ...(prev[selectedCourseId] || [])],
    }));

    setNewAnnouncement({ title: "", content: "" });
    toast.success("Announcement created!");
  };

  // Handle syllabus editing
  const handleStartEditSyllabus = () => {
    setSyllabusEditContent(courseSyllabus[selectedCourseId] || "");
    setEditingSyllabus(true);
  };

  const handleSaveSyllabus = () => {
    setCourseSyllabus(prev => ({
      ...prev,
      [selectedCourseId]: syllabusEditContent,
    }));
    setEditingSyllabus(false);
    toast.success("Syllabus updated!");
  };

  const handleCancelEditSyllabus = () => {
    setEditingSyllabus(false);
    setSyllabusEditContent("");
  };

  // Handle quiz taking
  const handleTakeQuiz = (assignment: Assignment, moduleName: string, courseId: string) => {
    // Use existing quiz questions if available, otherwise generate random ones
    let questions = assignment.quizQuestions || [];
    
    if (questions.length === 0) {
      // Generate random quiz questions as fallback
      const quizTopics = [
        { topic: "Data Structures", concepts: ["Arrays", "Linked Lists", "Trees", "Graphs", "Hash Tables"] },
        { topic: "Algorithms", concepts: ["Sorting", "Searching", "Dynamic Programming", "Greedy Algorithms", "Recursion"] },
        { topic: "Object-Oriented Programming", concepts: ["Classes", "Inheritance", "Polymorphism", "Encapsulation", "Abstraction"] },
        { topic: "Web Development", concepts: ["HTML", "CSS", "JavaScript", "React", "APIs"] },
        { topic: "Databases", concepts: ["SQL", "NoSQL", "Normalization", "Indexing", "Transactions"] },
      ];

      const numQuestions = 5;
      
      for (let i = 0; i < numQuestions; i++) {
        const topic = quizTopics[Math.floor(Math.random() * quizTopics.length)];
        const concept = topic.concepts[Math.floor(Math.random() * topic.concepts.length)];
        const correctAnswer = Math.floor(Math.random() * 4);
        
        const options = [
          `Understanding ${concept} fundamentals`,
          `Advanced ${concept} techniques`,
          `${concept} best practices`,
          `${concept} implementation strategies`,
        ];
        
        questions.push({
          id: `q${i + 1}`,
          question: `Which of the following best describes ${concept} in ${topic.topic}?`,
          options,
          correctAnswer,
        });
      }
    }

    setQuizState({
      questions,
      answers: {},
      submitted: false,
      score: null,
    });

    setCenterView({ 
      type: "quiz-taking", 
      data: { assignment, moduleName, courseId } 
    });
  };

  const handleQuizAnswerChange = (questionId: string, answerIndex: number) => {
    setQuizState(prev => ({
      ...prev,
      answers: {
        ...prev.answers,
        [questionId]: answerIndex,
      },
    }));
  };

  const handleQuizSubmit = () => {
    if (!centerView || centerView.type !== "quiz-taking") return;

    let correctCount = 0;
    quizState.questions.forEach(q => {
      if (quizState.answers[q.id] === q.correctAnswer) {
        correctCount++;
      }
    });

    const score = Math.round((correctCount / quizState.questions.length) * 100);
    
    setQuizState(prev => ({
      ...prev,
      submitted: true,
      score,
    }));

    // Update the assignment grade in the course modules
    const { assignment, courseId } = centerView.data;
    setCourseModules(prev => {
      const updatedModules = { ...prev };
      const modules = updatedModules[courseId] || [];
      
      const updatedModulesList = modules.map(module => ({
        ...module,
        assignments: module.assignments.map(a => 
          a.id === assignment.id 
            ? { 
                ...a, 
                gradeEarned: score, 
                gradeMax: 100,
                grade: `${score}%`,
                completed: true,
                status: "done" as AssignmentStatus
              }
            : a
        ),
      }));
      
      updatedModules[courseId] = updatedModulesList;
      return updatedModules;
    });

    toast.success(`Quiz submitted! You scored ${score}%`);
  };

  // Quiz creation handlers (for instructors)
  const handleCreateQuiz = (assignment: Assignment, moduleName: string, courseId: string, moduleId: string) => {
    // Load existing questions if available
    setQuizCreationState({
      questions: assignment.quizQuestions || [],
    });

    setCenterView({
      type: "quiz-creation",
      data: { assignment, moduleName, courseId, moduleId },
    });
  };

  const handleAddQuizQuestion = () => {
    const newQuestion = {
      id: `q${Date.now()}`,
      question: "",
      options: ["", "", "", ""],
      correctAnswer: 0,
    };

    setQuizCreationState(prev => ({
      questions: [...prev.questions, newQuestion],
    }));
  };

  const handleUpdateQuizQuestion = (questionId: string, field: string, value: any) => {
    setQuizCreationState(prev => ({
      questions: prev.questions.map(q =>
        q.id === questionId ? { ...q, [field]: value } : q
      ),
    }));
  };

  const handleUpdateQuizOption = (questionId: string, optionIndex: number, value: string) => {
    setQuizCreationState(prev => ({
      questions: prev.questions.map(q =>
        q.id === questionId
          ? {
              ...q,
              options: q.options.map((opt, idx) => (idx === optionIndex ? value : opt)),
            }
          : q
      ),
    }));
  };

  const handleDeleteQuizQuestion = (questionId: string) => {
    setQuizCreationState(prev => ({
      questions: prev.questions.filter(q => q.id !== questionId),
    }));
  };

  const handleSaveQuiz = () => {
    if (!centerView || centerView.type !== "quiz-creation") return;

    // Validate all questions
    const hasEmptyFields = quizCreationState.questions.some(q => 
      !q.question.trim() || q.options.some(opt => !opt.trim())
    );

    if (hasEmptyFields) {
      toast.error("Please fill in all questions and options");
      return;
    }

    if (quizCreationState.questions.length === 0) {
      toast.error("Please add at least one question");
      return;
    }

    const { assignment, courseId, moduleId } = centerView.data;

    // Update the assignment with quiz questions
    setCourseModules(prev => {
      const updatedModules = { ...prev };
      const modules = updatedModules[courseId] || [];
      
      const updatedModulesList = modules.map(module => 
        module.id === moduleId
          ? {
              ...module,
              assignments: module.assignments.map(a =>
                a.id === assignment.id
                  ? { ...a, quizQuestions: quizCreationState.questions, maxGrade: 100 }
                  : a
              ),
            }
          : module
      );
      
      updatedModules[courseId] = updatedModulesList;
      return updatedModules;
    });

    toast.success("Quiz saved successfully!");
    setCenterView({ type: "assignment", data: { assignment, moduleName: centerView.data.moduleName, courseId } });
  };

  // Update weightages
  const handleWeightageChange = (type: AssignmentType, value: number) => {
    setCourseWeightages(prev => ({
      ...prev,
      [selectedCourseId]: {
        ...prev[selectedCourseId],
        [type]: value,
      },
    }));
  };

  // Calculate student grades
  const calculateStudentGrade = (courseId: string) => {
    const modules = courseModules[courseId] || [];
    const weightages = courseWeightages[courseId] || { reading: 25, quiz: 25, video: 25, coding: 25 };
    
    const typeScores: Record<AssignmentType, { earned: number; max: number }> = {
      reading: { earned: 0, max: 0 },
      quiz: { earned: 0, max: 0 },
      video: { earned: 0, max: 0 },
      coding: { earned: 0, max: 0 },
    };

    modules.forEach(module => {
      module.assignments.forEach(assignment => {
        if (assignment.gradeEarned !== undefined && assignment.gradeMax !== undefined) {
          typeScores[assignment.type].earned += assignment.gradeEarned;
          typeScores[assignment.type].max += assignment.gradeMax;
        }
      });
    });

    let finalGrade = 0;
    Object.entries(typeScores).forEach(([type, scores]) => {
      if (scores.max > 0) {
        const percentage = (scores.earned / scores.max) * 100;
        const weightedScore = (percentage * weightages[type as AssignmentType]) / 100;
        finalGrade += weightedScore;
      }
    });

    return {
      finalGrade: Math.round(finalGrade * 100) / 100,
      typeScores,
    };
  };

  const navigateToAssignment = (assignmentId: string, courseId: string) => {
    // Find the assignment and its module
    const modules = courseModules[courseId];
    if (!modules) return;

    let foundAssignment: Assignment | undefined;
    let foundModuleName = "";

    modules.forEach(module => {
      const assignment = module.assignments.find(a => a.id === assignmentId);
      if (assignment) {
        foundAssignment = assignment;
        foundModuleName = module.name;
      }
    });

    if (foundAssignment) {
      // Switch to the course if not already selected
      if (selectedCourseId !== courseId) {
        setSelectedCourseId(courseId);
      }
      // Set the selected assignment
      setSelectedAssignment({
        assignment: foundAssignment,
        moduleName: foundModuleName,
        courseId: courseId,
      });
      // Set the center view to display the assignment
      setCenterView({
        type: "assignment",
        data: {
          assignment: foundAssignment,
          moduleName: foundModuleName,
          courseId: courseId,
        }
      });
    }
  };

  const currentModules = courseModules[selectedCourseId] || [];
  
  // Filter out analytics assignments from Course Info module if user is not an instructor
  const filteredModules = currentModules.map((module) => {
    if (module.isCourseInfo && !hasPermission(selectedCourseId, "Instructor")) {
      return {
        ...module,
        assignments: module.assignments.filter((a) => a.type !== "analytics"),
      };
    }
    return module;
  });
  
  const selectedCourse = courses.find(c => c.id === selectedCourseId);
  
  // Get all assignments with due dates for the calendar
  const getAllAssignmentsWithDueDates = () => {
    const allAssignments: Array<{
      id: string;
      title: string;
      dueDate: Date;
      completed: boolean;
      type: AssignmentType;
      courseId: string;
      courseName: string;
    }> = [];
    
    Object.entries(courseModules).forEach(([courseId, modules]) => {
      const course = courses.find(c => c.id === courseId);
      modules.forEach(module => {
        module.assignments.forEach(assignment => {
          if (assignment.dueDate) {
            allAssignments.push({
              id: assignment.id,
              title: assignment.name,
              dueDate: assignment.dueDate,
              completed: assignment.status === "done",
              type: assignment.type,
              courseId,
              courseName: course?.name || "Unknown",
            });
          }
        });
      });
    });
    
    return allAssignments;
  };

  return (
    <DndWrapper>
      <Toaster />
      <div className="h-screen flex" style={{ backgroundColor: theme.bg }}>
          {/* Left sidebar container with CourseBar, LeftSidebar, and ProfileSection */}
          <div className="flex flex-col h-full">
        <div className="flex flex-1 overflow-hidden">
          <CourseBar 
            onCourseSelect={setSelectedCourseId} 
            selectedCourseId={selectedCourseId}
            courses={courses}
            setCourses={setCourses}
            onCourseCreate={handleCourseCreate}
            isDarkMode={isDarkMode}
            setIsDarkMode={setIsDarkMode}
            theme={theme} 
          />
          <Resizable
            size={{ width: leftSidebarWidth, height: "100%" }}
            onResizeStop={(e, direction, ref, d) => {
              setLeftSidebarWidth(leftSidebarWidth + d.width);
            }}
            minWidth={250}
            maxWidth={600}
            enable={{
              right: true,
              top: false,
              bottom: false,
              left: false,
              topRight: false,
              bottomRight: false,
              bottomLeft: false,
              topLeft: false,
            }}
            handleStyles={{
              right: {
                width: "4px",
                right: "-2px",
                cursor: "ew-resize",
                height: "100%",
              },
            }}
            handleClasses={{
              right: "hover:bg-[#FFC627] transition-colors",
            }}
          >
            <LeftSidebar 
              theme={theme}
              selectedCourseId={selectedCourseId}
              selectedCourseName={selectedCourse?.name || "No Course"}
              selectedCourseColor={selectedCourse?.color || "#8C1D40"}
              modules={filteredModules}
              setModules={(modules) => updateCourseModules(selectedCourseId, modules)}
              onAssignmentSelect={(assignment, moduleName, moduleId) => {
                setSelectedAssignment({ assignment, moduleName, courseId: selectedCourseId, moduleId });
                setCenterView({ type: "assignment", data: { assignment, moduleName, courseId: selectedCourseId } });
              }}
              selectedAssignmentId={selectedAssignment?.assignment.id}
              onPeopleClick={() => setCenterView({ type: "people", courseId: selectedCourseId })}
              onSettingsClick={() => setCenterView({ type: "settings", courseId: selectedCourseId })}
              onLeaveGroup={handleLeaveGroup}
              onSyllabusClick={() => setCenterView({ type: "syllabus", courseId: selectedCourseId })}
              onAnnouncementsClick={() => setCenterView({ type: "announcements", courseId: selectedCourseId })}
              onGradesClick={() => setCenterView({ type: "grades", courseId: selectedCourseId })}
              onAnalyticsClick={() => setCenterView({ type: "analytics", courseId: selectedCourseId })}
              currentUserRole={getCurrentUserRole(selectedCourseId)}
              canCreateModule={canCreateModule(selectedCourseId)}
              canDeleteModule={canDeleteModule(selectedCourseId)}
              canCreateAssignment={canCreateAssignment(selectedCourseId)}
              canDeleteAssignment={canDeleteAssignment(selectedCourseId)}
              canReorderModules={canReorderModules(selectedCourseId)}
              canReorderAssignments={canReorderAssignments(selectedCourseId)}
              canViewContent={canViewContent(selectedCourseId)}
            />
          </Resizable>
        </div>
        {/* Profile Section spanning both CourseBar and LeftSidebar */}
        <ProfileSection 
          theme={theme}
          isDarkMode={isDarkMode}
          setIsDarkMode={setIsDarkMode}
          isStudentView={isStudentView}
          setIsStudentView={setIsStudentView}
          currentUser={currentUser}
        />
      </div>
      <div className="flex-1 p-8 overflow-auto" style={{ backgroundColor: theme.bg }}>
        <div className="max-w-5xl mx-auto">
          {centerView?.type === "assignment" && selectedAssignment ? (
            <div className="space-y-6">
              {/* Assignment Header */}
              <div className="flex items-center gap-3">
                <button
                  onClick={() => {
                    setSelectedAssignment(null);
                    setCenterView(null);
                  }}
                  className="p-2 rounded-lg transition-colors hover:bg-opacity-10"
                  style={{ 
                    backgroundColor: theme.bgSecondary,
                    color: theme.textMuted 
                  }}
                >
                  ← Back
                </button>
                <div>
                  <p className="text-xs uppercase tracking-wide" style={{ color: theme.textMuted }}>
                    {selectedAssignment.moduleName}
                  </p>
                  <h1 className="text-2xl" style={{ color: theme.text }}>
                    {selectedAssignment.assignment.name}
                  </h1>
                </div>
              </div>

              {/* Assignment Type Badge */}
              <div className="flex items-center gap-2">
                <div
                  className="px-3 py-1 rounded-full text-sm flex items-center gap-2"
                  style={{
                    backgroundColor: (() => {
                      const colors = {
                        reading: "#3B82F6",
                        quiz: "#8B5CF6",
                        video: "#10B981",
                        coding: "#F59E0B",
                      };
                      return colors[selectedAssignment.assignment.type] + "20";
                    })(),
                    color: (() => {
                      const colors = {
                        reading: "#3B82F6",
                        quiz: "#8B5CF6",
                        video: "#10B981",
                        coding: "#F59E0B",
                      };
                      return colors[selectedAssignment.assignment.type];
                    })(),
                  }}
                >
                  <div
                    className="w-2 h-2 rounded-full"
                    style={{
                      backgroundColor: (() => {
                        const colors = {
                          reading: "#3B82F6",
                          quiz: "#8B5CF6",
                          video: "#10B981",
                          coding: "#F59E0B",
                        };
                        return colors[selectedAssignment.assignment.type];
                      })(),
                    }}
                  />
                  {selectedAssignment.assignment.type.charAt(0).toUpperCase() + 
                   selectedAssignment.assignment.type.slice(1)}
                </div>
              </div>

              {/* Assignment Details Card */}
              <div 
                className="rounded-lg border"
                style={{
                  backgroundColor: theme.bgSecondary,
                  borderColor: theme.border,
                }}
              >
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-6">
                  {/* Points/Grade */}
                  <div>
                    <p className="text-xs uppercase tracking-wide mb-2" style={{ color: theme.textMuted }}>
                      Grade
                    </p>
                    <p className="text-2xl font-semibold" style={{ color: theme.text }}>
                      {selectedAssignment.assignment.gradeEarned || "--"} / {selectedAssignment.assignment.maxGrade || selectedAssignment.assignment.gradeMax || 100}
                    </p>
                    <p className="text-xs mt-1" style={{ 
                      color: selectedAssignment.assignment.gradeEarned 
                        ? (selectedAssignment.assignment.gradeEarned >= (selectedAssignment.assignment.maxGrade || selectedAssignment.assignment.gradeMax || 100) * 0.9 ? "#10B981" : 
                           selectedAssignment.assignment.gradeEarned >= (selectedAssignment.assignment.maxGrade || selectedAssignment.assignment.gradeMax || 100) * 0.7 ? "#FFC627" : "#EF4444")
                        : theme.textMuted 
                    }}>
                      {selectedAssignment.assignment.gradeEarned 
                        ? `${((selectedAssignment.assignment.gradeEarned / (selectedAssignment.assignment.maxGrade || selectedAssignment.assignment.gradeMax || 100)) * 100).toFixed(1)}%`
                        : "Not graded"}
                    </p>
                  </div>

                  {/* Submission Status */}
                  <div>
                    <p className="text-xs uppercase tracking-wide mb-2" style={{ color: theme.textMuted }}>
                      Status
                    </p>
                    <div className="flex items-center gap-2">
                      {selectedAssignment.assignment.completed ? (
                        <>
                          <CheckCircle2 size={20} style={{ color: "#10B981" }} />
                          <span style={{ color: "#10B981" }}>Submitted</span>
                        </>
                      ) : (
                        <>
                          <Circle size={20} style={{ color: theme.textMuted }} />
                          <span style={{ color: theme.textMuted }}>Not submitted</span>
                        </>
                      )}
                    </div>
                    {selectedAssignment.assignment.submittedDate && (
                      <p className="text-xs mt-1" style={{ color: theme.textMuted }}>
                        {new Date(selectedAssignment.assignment.submittedDate).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    )}
                  </div>

                  {/* Due Date */}
                  <div>
                    <p className="text-xs uppercase tracking-wide mb-2" style={{ color: theme.textMuted }}>
                      Due Date
                    </p>
                    <div className="flex items-center gap-2">
                      <Clock size={16} style={{ color: theme.textMuted }} />
                      <span style={{ color: theme.text }}>
                        {selectedAssignment.assignment.dueDate 
                          ? new Date(selectedAssignment.assignment.dueDate).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric'
                            })
                          : "No due date"}
                      </span>
                    </div>
                    {selectedAssignment.assignment.dueDate && new Date(selectedAssignment.assignment.dueDate) < new Date() && !selectedAssignment.assignment.completed && (
                      <p className="text-xs mt-1" style={{ color: "#EF4444" }}>
                        Overdue
                      </p>
                    )}
                  </div>

                  {/* Canvas Link */}
                  <div>
                    <p className="text-xs uppercase tracking-wide mb-2" style={{ color: theme.textMuted }}>
                      Canvas
                    </p>
                    {selectedAssignment.assignment.canvasAssignmentId ? (
                      <div className="flex items-center gap-2">
                        <Link2 size={16} style={{ color: "#10B981" }} />
                        <span style={{ color: "#10B981" }}>Linked</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <span style={{ color: theme.textMuted }}>Not linked</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Instructor-only: Additional Details */}
                {hasPermission(selectedCourseId, "Instructor") && (
                  <>
                    <div 
                      className="border-t px-6 py-4"
                      style={{ borderColor: theme.border }}
                    >
                      <h3 className="text-sm font-medium mb-3" style={{ color: theme.text }}>
                        Instructor View
                      </h3>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span style={{ color: theme.textMuted }}>Assignment ID:</span>
                          <span className="ml-2 font-mono" style={{ color: theme.text }}>
                            {selectedAssignment.assignment.id}
                          </span>
                        </div>
                        <div>
                          <span style={{ color: theme.textMuted }}>Module ID:</span>
                          <span className="ml-2 font-mono" style={{ color: theme.text }}>
                            {selectedAssignment.moduleId}
                          </span>
                        </div>
                        <div>
                          <span style={{ color: theme.textMuted }}>Type:</span>
                          <span className="ml-2" style={{ color: theme.text }}>
                            {selectedAssignment.assignment.type}
                          </span>
                        </div>
                        <div>
                          <span style={{ color: theme.textMuted }}>Weight Category:</span>
                          <span className="ml-2" style={{ color: theme.text }}>
                            {courseWeightages[selectedCourseId]?.[selectedAssignment.assignment.type] || 25}%
                          </span>
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>

              {/* Assignment Description */}
              <div 
                className="rounded-lg p-6 border"
                style={{
                  backgroundColor: theme.bgSecondary,
                  borderColor: theme.border,
                }}
              >
                <h2 className="mb-4" style={{ color: theme.text }}>Description</h2>
                <p style={{ color: theme.textSecondary }}>
                  This is a {selectedAssignment.assignment.type} assignment. 
                  {selectedAssignment.assignment.type === "reading" && " Complete the reading material and take notes on key concepts."}
                  {selectedAssignment.assignment.type === "quiz" && " Answer all questions to the best of your ability. You have unlimited attempts."}
                  {selectedAssignment.assignment.type === "video" && " Watch the video lecture and take notes on important topics discussed."}
                  {selectedAssignment.assignment.type === "coding" && " Complete the coding challenge and submit your solution."}
                </p>
              </div>

              {/* Action Buttons */}
              {selectedAssignment.assignment.type === "quiz" ? (
                <div className="flex gap-3">
                  <Button
                    onClick={() => setCenterView(null)}
                    style={{ 
                      backgroundColor: theme.bgSecondary,
                      borderColor: theme.border,
                      color: theme.text,
                    }}
                    className="border"
                  >
                    Back
                  </Button>
                  
                  {hasPermission(selectedCourseId, "Instructor") ? (
                    <Button
                      onClick={() =>
                        handleCreateQuiz(
                          selectedAssignment.assignment,
                          selectedAssignment.moduleName,
                          selectedAssignment.courseId,
                          selectedAssignment.moduleId
                        )
                      }
                      style={{ backgroundColor: "#8C1D40", color: "white" }}
                      className="hover:opacity-90"
                    >
                      <Edit2 className="mr-2" size={16} />
                      {selectedAssignment.assignment.quizQuestions?.length ? "Edit Quiz Questions" : "Create Quiz Questions"}
                    </Button>
                  ) : (
                    <Button
                      onClick={() =>
                        handleTakeQuiz(
                          selectedAssignment.assignment,
                          selectedAssignment.moduleName,
                          selectedAssignment.courseId
                        )
                      }
                      style={{ backgroundColor: "#8C1D40", color: "white" }}
                      className="hover:opacity-90"
                      disabled={!selectedAssignment.assignment.quizQuestions?.length}
                    >
                      Take Quiz
                      {selectedAssignment.assignment.grade && (
                        <span className="ml-2 px-2 py-1 rounded text-xs" style={{ backgroundColor: "#FFC627", color: "#1a1a1a" }}>
                          {selectedAssignment.assignment.grade}
                        </span>
                      )}
                    </Button>
                  )}
                </div>
              ) : (
                <div className="flex gap-3">
                  <Button
                    onClick={() => setCenterView(null)}
                    style={{ 
                      backgroundColor: theme.bgSecondary,
                      borderColor: theme.border,
                      color: theme.text,
                    }}
                    className="border"
                  >
                    Back
                  </Button>
                  <button
                    className="px-6 py-3 rounded-lg text-white transition-colors"
                    style={{
                      backgroundColor: "#8C1D40",
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#7a1a38"}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "#8C1D40"}
                  >
                    {selectedAssignment.assignment.type === "reading" && "Start Reading"}
                    {selectedAssignment.assignment.type === "video" && "Watch Video"}
                    {selectedAssignment.assignment.type === "coding" && "Open Editor"}
                  </button>
                </div>
              )}
            </div>
          ) : centerView?.type === "syllabus" ? (
            <div className="space-y-6">
              {/* Syllabus Header */}
              <div className="flex items-center justify-between">
                <h1 className="text-3xl" style={{ color: theme.text }}>
                  <FileText className="inline mr-3 mb-1" size={32} />
                  Syllabus
                </h1>
                {hasPermission(selectedCourseId, "Instructor") && !editingSyllabus && (
                  <Button
                    onClick={handleStartEditSyllabus}
                    style={{ backgroundColor: "#8C1D40", color: "white" }}
                    className="hover:opacity-90"
                  >
                    <Edit2 className="mr-2" size={16} />
                    Edit Syllabus
                  </Button>
                )}
                {editingSyllabus && (
                  <div className="flex gap-2">
                    <Button
                      onClick={handleSaveSyllabus}
                      style={{ backgroundColor: "#8C1D40", color: "white" }}
                      className="hover:opacity-90"
                    >
                      Save
                    </Button>
                    <Button
                      onClick={handleCancelEditSyllabus}
                      variant="outline"
                      style={{ borderColor: theme.border, color: theme.text }}
                    >
                      Cancel
                    </Button>
                  </div>
                )}
              </div>

              {/* Syllabus Content */}
              <div
                className="rounded-lg p-6 border"
                style={{
                  backgroundColor: theme.bgSecondary,
                  borderColor: theme.border,
                }}
              >
                {editingSyllabus ? (
                  <textarea
                    value={syllabusEditContent}
                    onChange={(e) => setSyllabusEditContent(e.target.value)}
                    className="w-full min-h-[500px] p-4 rounded bg-transparent border"
                    style={{
                      borderColor: theme.border,
                      color: theme.text,
                      fontFamily: "monospace",
                    }}
                    placeholder="Enter syllabus content (Markdown supported)..."
                  />
                ) : (
                  <div
                    className="prose prose-invert max-w-none"
                    style={{ color: theme.text }}
                  >
                    {(courseSyllabus[selectedCourseId] || "No syllabus available yet.")
                      .split("\n")
                      .map((line, i) => {
                        if (line.startsWith("# ")) {
                          return (
                            <h1 key={i} style={{ color: theme.text }}>
                              {line.substring(2)}
                            </h1>
                          );
                        } else if (line.startsWith("## ")) {
                          return (
                            <h2 key={i} style={{ color: theme.text }}>
                              {line.substring(3)}
                            </h2>
                          );
                        } else if (line.startsWith("- ")) {
                          return (
                            <li key={i} style={{ color: theme.textSecondary }}>
                              {line.substring(2)}
                            </li>
                          );
                        } else if (line.trim()) {
                          return (
                            <p key={i} style={{ color: theme.textSecondary }}>
                              {line}
                            </p>
                          );
                        }
                        return <br key={i} />;
                      })}
                  </div>
                )}
              </div>
            </div>
          ) : centerView?.type === "announcements" ? (
            <div className="space-y-6">
              {/* Announcements Header */}
              <div className="flex items-center justify-between">
                <h1 className="text-3xl" style={{ color: theme.text }}>
                  <Bell className="inline mr-3 mb-1" size={32} />
                  Announcements
                </h1>
              </div>

              {/* Create Announcement (Instructors only) */}
              {hasPermission(selectedCourseId, "Instructor") && (
                <div
                  className="rounded-lg p-6 border"
                  style={{
                    backgroundColor: theme.bgSecondary,
                    borderColor: theme.border,
                  }}
                >
                  <h2 className="mb-4" style={{ color: theme.text }}>
                    Create New Announcement
                  </h2>
                  <div className="space-y-4">
                    <Input
                      placeholder="Announcement Title"
                      value={newAnnouncement.title}
                      onChange={(e) =>
                        setNewAnnouncement({ ...newAnnouncement, title: e.target.value })
                      }
                      style={{
                        backgroundColor: theme.bg,
                        borderColor: theme.border,
                        color: theme.text,
                      }}
                    />
                    <textarea
                      placeholder="Announcement Content"
                      value={newAnnouncement.content}
                      onChange={(e) =>
                        setNewAnnouncement({ ...newAnnouncement, content: e.target.value })
                      }
                      className="w-full min-h-[120px] p-3 rounded border"
                      style={{
                        backgroundColor: theme.bg,
                        borderColor: theme.border,
                        color: theme.text,
                      }}
                    />
                    <Button
                      onClick={handleCreateAnnouncement}
                      style={{ backgroundColor: "#8C1D40", color: "white" }}
                      className="hover:opacity-90"
                    >
                      Post Announcement
                    </Button>
                  </div>
                </div>
              )}

              {/* Announcements List */}
              <div className="space-y-4">
                {(courseAnnouncements[selectedCourseId] || []).length === 0 ? (
                  <div
                    className="rounded-lg p-8 border text-center"
                    style={{
                      backgroundColor: theme.bgSecondary,
                      borderColor: theme.border,
                    }}
                  >
                    <p style={{ color: theme.textMuted }}>No announcements yet</p>
                  </div>
                ) : (
                  (courseAnnouncements[selectedCourseId] || []).map((announcement) => (
                    <div
                      key={announcement.id}
                      className="rounded-lg p-6 border"
                      style={{
                        backgroundColor: theme.bgSecondary,
                        borderColor: theme.border,
                      }}
                    >
                      <div className="flex items-start gap-4">
                        <div
                          className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                          style={{ backgroundColor: announcement.authorColor }}
                        >
                          <span className="text-white">{announcement.authorInitials}</span>
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-2">
                            <div>
                              <h3 className="text-lg" style={{ color: theme.text }}>
                                {announcement.title}
                              </h3>
                              <p className="text-sm" style={{ color: theme.textMuted }}>
                                {announcement.authorName} •{" "}
                                {announcement.timestamp.toLocaleDateString("en-US", {
                                  month: "short",
                                  day: "numeric",
                                  year: "numeric",
                                })}
                              </p>
                            </div>
                          </div>
                          <p style={{ color: theme.textSecondary }}>{announcement.content}</p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          ) : centerView?.type === "quiz-taking" ? (
            <div className="space-y-6">
              {/* Quiz Header */}
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl mb-2" style={{ color: theme.text }}>
                    {centerView.data.assignment.name}
                  </h1>
                  <p style={{ color: theme.textMuted }}>
                    {centerView.data.moduleName}
                  </p>
                </div>
                {quizState.submitted && quizState.score !== null && (
                  <div className="text-right">
                    <div className="text-4xl font-bold mb-1" style={{ 
                      color: quizState.score >= 70 ? "#10B981" : quizState.score >= 50 ? "#FFC627" : "#EF4444" 
                    }}>
                      {quizState.score}%
                    </div>
                    <div style={{ color: theme.textMuted }}>
                      {quizState.questions.filter(q => quizState.answers[q.id] === q.correctAnswer).length} / {quizState.questions.length} correct
                    </div>
                  </div>
                )}
              </div>

              {/* Quiz Instructions */}
              {!quizState.submitted && (
                <div 
                  className="rounded-lg p-4 border"
                  style={{
                    backgroundColor: theme.bgSecondary,
                    borderColor: theme.border,
                  }}
                >
                  <p style={{ color: theme.text }}>
                    Answer all questions and click Submit when you're ready. You can change your answers before submitting.
                  </p>
                </div>
              )}

              {/* Questions */}
              <div className="space-y-6">
                {quizState.questions.map((question, index) => (
                  <div 
                    key={question.id}
                    className="rounded-lg p-6 border"
                    style={{
                      backgroundColor: theme.bgSecondary,
                      borderColor: theme.border,
                    }}
                  >
                    <div className="flex items-start gap-4">
                      <div 
                        className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center"
                        style={{ 
                          backgroundColor: "#8B5CF6",
                          color: "white",
                        }}
                      >
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <h3 className="mb-4" style={{ color: theme.text }}>
                          {question.question}
                        </h3>
                        <div className="space-y-3">
                          {question.options.map((option, optionIndex) => {
                            const isSelected = quizState.answers[question.id] === optionIndex;
                            const isCorrect = optionIndex === question.correctAnswer;
                            const showCorrectAnswer = quizState.submitted;
                            
                            return (
                              <button
                                key={optionIndex}
                                onClick={() => !quizState.submitted && handleQuizAnswerChange(question.id, optionIndex)}
                                disabled={quizState.submitted}
                                className="w-full text-left p-4 rounded-lg border transition-all"
                                style={{
                                  backgroundColor: showCorrectAnswer && isCorrect 
                                    ? "#10B98120" 
                                    : showCorrectAnswer && isSelected && !isCorrect
                                    ? "#EF444420"
                                    : isSelected 
                                    ? "#8B5CF620" 
                                    : theme.bg,
                                  borderColor: showCorrectAnswer && isCorrect
                                    ? "#10B981"
                                    : showCorrectAnswer && isSelected && !isCorrect
                                    ? "#EF4444"
                                    : isSelected 
                                    ? "#8B5CF6" 
                                    : theme.border,
                                  borderWidth: isSelected || (showCorrectAnswer && isCorrect) ? "2px" : "1px",
                                  color: theme.text,
                                  cursor: quizState.submitted ? "default" : "pointer",
                                }}
                              >
                                <div className="flex items-center gap-3">
                                  <div 
                                    className="w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0"
                                    style={{
                                      borderColor: showCorrectAnswer && isCorrect
                                        ? "#10B981"
                                        : showCorrectAnswer && isSelected && !isCorrect
                                        ? "#EF4444"
                                        : isSelected 
                                        ? "#8B5CF6" 
                                        : theme.border,
                                      backgroundColor: isSelected ? (
                                        showCorrectAnswer && isCorrect
                                          ? "#10B981"
                                          : showCorrectAnswer && !isCorrect
                                          ? "#EF4444"
                                          : "#8B5CF6"
                                      ) : "transparent",
                                    }}
                                  >
                                    {isSelected && (
                                      <div className="w-2 h-2 rounded-full bg-white" />
                                    )}
                                  </div>
                                  <span className="flex-1">{option}</span>
                                  {showCorrectAnswer && isCorrect && (
                                    <CheckCircle2 size={20} color="#10B981" />
                                  )}
                                  {showCorrectAnswer && isSelected && !isCorrect && (
                                    <XCircle size={20} color="#EF4444" />
                                  )}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Submit Button */}
              {!quizState.submitted ? (
                <div className="flex justify-end gap-3">
                  <Button
                    onClick={() => {
                      setCenterView({ 
                        type: "assignment", 
                        data: centerView.data 
                      });
                      setQuizState({
                        questions: [],
                        answers: {},
                        submitted: false,
                        score: null,
                      });
                    }}
                    style={{ 
                      backgroundColor: theme.bgSecondary,
                      borderColor: theme.border,
                      color: theme.text,
                    }}
                    className="border"
                  >
                    Back to Assignment
                  </Button>
                  <Button
                    onClick={handleQuizSubmit}
                    disabled={Object.keys(quizState.answers).length !== quizState.questions.length}
                    style={{ 
                      backgroundColor: "#8C1D40", 
                      color: "white",
                      opacity: Object.keys(quizState.answers).length !== quizState.questions.length ? 0.5 : 1,
                    }}
                    className="hover:opacity-90"
                  >
                    Submit Quiz
                  </Button>
                </div>
              ) : (
                <div className="flex justify-end gap-3">
                  <Button
                    onClick={() => {
                      setCenterView({ 
                        type: "assignment", 
                        data: centerView.data 
                      });
                      setQuizState({
                        questions: [],
                        answers: {},
                        submitted: false,
                        score: null,
                      });
                    }}
                    style={{ 
                      backgroundColor: theme.bgSecondary,
                      borderColor: theme.border,
                      color: theme.text,
                    }}
                    className="border"
                  >
                    Back to Assignment
                  </Button>
                  <Button
                    onClick={() => {
                      handleTakeQuiz(
                        centerView.data.assignment,
                        centerView.data.moduleName,
                        centerView.data.courseId
                      );
                    }}
                    style={{ 
                      backgroundColor: "#8C1D40", 
                      color: "white" 
                    }}
                    className="hover:opacity-90"
                  >
                    Retake Quiz
                  </Button>
                </div>
              )}
            </div>
          ) : centerView?.type === "quiz-creation" ? (
            <div className="space-y-6">
              {/* Quiz Creation Header */}
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl mb-2" style={{ color: theme.text }}>
                    {centerView.data.assignment.quizQuestions?.length ? "Edit Quiz" : "Create Quiz"}
                  </h1>
                  <p style={{ color: theme.textMuted }}>
                    {centerView.data.assignment.name} - {centerView.data.moduleName}
                  </p>
                </div>
              </div>

              {/* Instructions */}
              <div 
                className="rounded-lg p-4 border"
                style={{
                  backgroundColor: theme.bgSecondary,
                  borderColor: theme.border,
                }}
              >
                <p style={{ color: theme.text }}>
                  Create multiple choice questions for this quiz. Each question should have 4 options with one correct answer.
                </p>
              </div>

              {/* Questions List */}
              <div className="space-y-6">
                {quizCreationState.questions.map((question, questionIndex) => (
                  <div 
                    key={question.id}
                    className="rounded-lg p-6 border"
                    style={{
                      backgroundColor: theme.bgSecondary,
                      borderColor: theme.border,
                    }}
                  >
                    <div className="flex items-start gap-4">
                      <div 
                        className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center"
                        style={{ 
                          backgroundColor: "#8B5CF6",
                          color: "white",
                        }}
                      >
                        {questionIndex + 1}
                      </div>
                      <div className="flex-1 space-y-4">
                        <div>
                          <label className="block mb-2 text-sm" style={{ color: theme.text }}>
                            Question
                          </label>
                          <Input
                            value={question.question}
                            onChange={(e) => handleUpdateQuizQuestion(question.id, "question", e.target.value)}
                            placeholder="Enter your question..."
                            style={{
                              backgroundColor: theme.bg,
                              borderColor: theme.border,
                              color: theme.text,
                            }}
                          />
                        </div>

                        <div className="space-y-3">
                          <label className="block text-sm" style={{ color: theme.text }}>
                            Options (Select the correct answer)
                          </label>
                          {question.options.map((option, optionIndex) => (
                            <div key={optionIndex} className="flex items-center gap-3">
                              <button
                                onClick={() => handleUpdateQuizQuestion(question.id, "correctAnswer", optionIndex)}
                                className="flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all"
                                style={{
                                  borderColor: question.correctAnswer === optionIndex ? "#10B981" : theme.border,
                                  backgroundColor: question.correctAnswer === optionIndex ? "#10B981" : "transparent",
                                }}
                              >
                                {question.correctAnswer === optionIndex && (
                                  <CheckCircle2 size={14} color="white" />
                                )}
                              </button>
                              <Input
                                value={option}
                                onChange={(e) => handleUpdateQuizOption(question.id, optionIndex, e.target.value)}
                                placeholder={`Option ${optionIndex + 1}`}
                                style={{
                                  backgroundColor: theme.bg,
                                  borderColor: theme.border,
                                  color: theme.text,
                                }}
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                      <Button
                        onClick={() => handleDeleteQuizQuestion(question.id)}
                        size="sm"
                        variant="ghost"
                        style={{ color: "#EF4444" }}
                      >
                        <Trash2 size={18} />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Add Question Button */}
              <Button
                onClick={handleAddQuizQuestion}
                style={{ 
                  backgroundColor: theme.bgSecondary,
                  borderColor: theme.border,
                  color: theme.text,
                }}
                className="border w-full"
              >
                + Add Question
              </Button>

              {/* Save/Cancel Buttons */}
              <div className="flex justify-end gap-3">
                <Button
                  onClick={() => {
                    setCenterView({ 
                      type: "assignment", 
                      data: {
                        assignment: centerView.data.assignment,
                        moduleName: centerView.data.moduleName,
                        courseId: centerView.data.courseId,
                        moduleId: centerView.data.moduleId,
                      }
                    });
                  }}
                  style={{ 
                    backgroundColor: theme.bgSecondary,
                    borderColor: theme.border,
                    color: theme.text,
                  }}
                  className="border"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleSaveQuiz}
                  style={{ 
                    backgroundColor: "#8C1D40", 
                    color: "white" 
                  }}
                  className="hover:opacity-90"
                  disabled={quizCreationState.questions.length === 0}
                >
                  Save Quiz
                </Button>
              </div>
            </div>
          ) : centerView?.type === "grades" ? (
            <GradesView
              courseId={selectedCourseId}
              modules={currentModules}
              theme={theme}
              hasPermission={hasPermission}
              courseWeightages={courseWeightages[selectedCourseId] || { reading: 25, quiz: 25, video: 25, coding: 25 }}
              handleWeightageChange={handleWeightageChange}
              calculateStudentGrade={calculateStudentGrade}
              linkAssignmentToCanvas={linkAssignmentToCanvas}
              isStudentView={isStudentView}
            />
          ) : centerView?.type === "analytics" ? (
            <AnalyticsView
              courseId={selectedCourseId}
              modules={currentModules}
              theme={theme}
              totalStudents={courses.find((c) => c.id === selectedCourseId)?.members?.length || 0}
            />
          ) : centerView?.type === "grades-old-backup" ? (
            <div className="space-y-6">
              {/* Grades Header */}
              <div className="flex items-center justify-between">
                <h1 className="text-3xl" style={{ color: theme.text }}>
                  <Award className="inline mr-3 mb-1" size={32} />
                  Grades
                </h1>
              </div>

              {/* Weightages (Instructor/TA only) */}
              {hasPermission(selectedCourseId, "Instructor") && (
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
                    {Object.entries(courseWeightages[selectedCourseId] || {}).map(
                      ([type, weight]) => (
                        <div key={type} className="space-y-2">
                          <label className="flex items-center gap-2" style={{ color: theme.text }}>
                            <div
                              className="w-3 h-3 rounded-full"
                              style={{
                                backgroundColor:
                                  type === "reading"
                                    ? "#3B82F6"
                                    : type === "quiz"
                                    ? "#8B5CF6"
                                    : type === "video"
                                    ? "#10B981"
                                    : "#F59E0B",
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
                                  type as AssignmentType,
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
                      )
                    )}
                  </div>
                  <div className="mt-4 pt-4 border-t" style={{ borderColor: theme.border }}>
                    <p style={{ color: theme.textMuted }}>
                      Total:{" "}
                      <span
                        style={{
                          color:
                            Object.values(courseWeightages[selectedCourseId] || {}).reduce(
                              (a, b) => a + b,
                              0
                            ) === 100
                              ? "#10B981"
                              : "#EF4444",
                        }}
                      >
                        {Object.values(courseWeightages[selectedCourseId] || {}).reduce(
                          (a, b) => a + b,
                          0
                        )}
                        %
                      </span>
                    </p>
                  </div>
                </div>
              )}

              {/* Student Grade Overview */}
              {(() => {
                const { finalGrade, typeScores } = calculateStudentGrade(selectedCourseId);
                return (
                  <div
                    className="rounded-lg p-6 border"
                    style={{
                      backgroundColor: theme.bgSecondary,
                      borderColor: theme.border,
                    }}
                  >
                    <h2 className="mb-4" style={{ color: theme.text }}>
                      {hasPermission(selectedCourseId, "Instructor")
                        ? "Grade Overview"
                        : "Your Grades"}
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
                                  backgroundColor:
                                    type === "reading"
                                      ? "#3B82F6"
                                      : type === "quiz"
                                      ? "#8B5CF6"
                                      : type === "video"
                                      ? "#10B981"
                                      : "#F59E0B",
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
                                backgroundColor:
                                  type === "reading"
                                    ? "#3B82F6"
                                    : type === "quiz"
                                    ? "#8B5CF6"
                                    : type === "video"
                                    ? "#10B981"
                                    : "#F59E0B",
                              }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}
            </div>
          ) : centerView?.type === "people" ? (
            <div className="space-y-6">
              {/* People Header */}
              <div className="flex items-center justify-between">
                <h1 className="text-3xl" style={{ color: theme.text }}>
                  <User className="inline mr-3 mb-1" size={32} />
                  People
                </h1>
                {canAddMembers(selectedCourseId) && (
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button
                        style={{ backgroundColor: "#8C1D40", color: "white" }}
                        className="hover:opacity-90"
                      >
                        <UserPlus className="mr-2" size={16} />
                        Add Member
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="bg-[#1a1a1a] border-gray-700 text-white">
                      <DialogHeader>
                        <DialogTitle className="text-white">Add Member to Course</DialogTitle>
                        <DialogDescription className="text-gray-400">
                          Enter member details to add them to this course.
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4 mt-4">
                        <Input
                          placeholder="Name"
                          value={newMember.name}
                          onChange={(e) => setNewMember({ ...newMember, name: e.target.value })}
                          className="border-gray-700 bg-[#2a2a2a] text-white placeholder:text-gray-500"
                        />
                        <Input
                          placeholder="Email"
                          value={newMember.email}
                          onChange={(e) => setNewMember({ ...newMember, email: e.target.value })}
                          className="border-gray-700 bg-[#2a2a2a] text-white placeholder:text-gray-500"
                        />
                        <Select
                          value={newMember.role}
                          onValueChange={(value) => setNewMember({ ...newMember, role: value })}
                        >
                          <SelectTrigger className="border-gray-700 bg-[#2a2a2a] text-white">
                            <SelectValue placeholder="Select role" />
                          </SelectTrigger>
                          <SelectContent className="bg-[#2a2a2a] border-gray-700 text-white">
                            <SelectItem value="Instructor" className="text-white focus:bg-[#3a3a3a]">Instructor</SelectItem>
                            <SelectItem value="Student" className="text-white focus:bg-[#3a3a3a]">Student</SelectItem>
                          </SelectContent>
                        </Select>
                        <Button
                          onClick={() => {
                            if (!newMember.name.trim() || !newMember.email.trim()) {
                              toast.error("Please fill in all fields");
                              return;
                            }
                            const member = {
                              id: `member-${Date.now()}`,
                              name: newMember.name,
                              email: newMember.email,
                              initials: newMember.name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2),
                              role: newMember.role,
                              color: `hsl(${Math.random() * 360}, 70%, 50%)`,
                              isOwner: false,
                            };
                            setCourseMembers(prev => ({
                              ...prev,
                              [selectedCourseId]: [...(prev[selectedCourseId] || []), member],
                            }));
                            setNewMember({ name: "", email: "", role: "Student" });
                            toast.success(`${member.name} added to course`);
                          }}
                          className="w-full bg-[#8C1D40] hover:bg-[#7a1a38] text-white"
                        >
                          Add Member
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                )}
              </div>

              {/* Member Count */}
              <p className="text-sm" style={{ color: theme.textMuted }}>
                Total members: {(courseMembers[selectedCourseId] || []).length}
              </p>

              {/* Members List */}
              <div
                className="rounded-lg border overflow-hidden"
                style={{
                  backgroundColor: theme.bgSecondary,
                  borderColor: theme.border,
                }}
              >
                <div className="overflow-x-auto">
                  <table className="w-full" style={{ minWidth: "600px" }}>
                    <thead>
                      <tr style={{ borderBottom: `1px solid ${theme.border}` }}>
                        <th className="text-left p-4" style={{ color: theme.textMuted }}>Member</th>
                        <th className="text-left p-4" style={{ color: theme.textMuted }}>Email</th>
                        <th className="text-right p-4" style={{ color: theme.textMuted }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(courseMembers[selectedCourseId] || []).map((member, index) => (
                        <tr
                          key={member.id}
                          style={{
                            borderBottom: index < (courseMembers[selectedCourseId] || []).length - 1 ? `1px solid ${theme.border}` : "none",
                          }}
                        >
                          <td className="p-4">
                            <div className="flex items-center gap-3">
                              <div
                                className="w-10 h-10 min-w-[40px] rounded-full flex items-center justify-center flex-shrink-0"
                                style={{ backgroundColor: member.color }}
                              >
                                <span className="text-white text-sm">{member.initials}</span>
                              </div>
                              <div className="min-w-0">
                                <p className="truncate" style={{ color: theme.text }}>{member.name}</p>
                                {member.isOwner && (
                                  <div className="mt-1">
                                    <GraduationCap className="w-4 h-4" style={{ color: "#FFC627" }} />
                                  </div>
                                )}
                                {member.id === currentUserId && !member.isOwner && (
                                  <span className="text-xs px-2 py-0.5 rounded inline-block mt-1" style={{ backgroundColor: theme.bgTertiary, color: theme.text }}>
                                    You
                                  </span>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="p-4" style={{ color: theme.textSecondary }}>
                            <span className="truncate block">{member.email}</span>
                          </td>
                          <td className="p-4">
                            <div className="flex flex-col items-end gap-1">
                              {canTransferOwnership(selectedCourseId) && !member.isOwner && member.id !== currentUserId && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => {
                                    setTransferOwnershipDialog({
                                      open: true,
                                      personId: member.id,
                                      personName: member.name,
                                    });
                                  }}
                                  className="text-yellow-500 hover:text-yellow-600 hover:bg-yellow-500/10 h-7 px-2 text-xs"
                                >
                                  <GraduationCap className="w-3 h-3 mr-1" />
                                  Transfer
                                </Button>
                              )}
                              {canRemoveMembers(selectedCourseId) && !member.isOwner && member.id !== currentUserId && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => {
                                    setRemoveMemberDialog({
                                      open: true,
                                      personId: member.id,
                                      personName: member.name,
                                    });
                                  }}
                                  className="text-red-500 hover:text-red-600 hover:bg-red-500/10 h-7 px-2 text-xs"
                                >
                                  <Trash2 className="w-3 h-3 mr-1" />
                                  Remove
                                </Button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : centerView?.type === "settings" ? (
            <SettingsView
              courseId={selectedCourseId}
              courseName={selectedCourse?.name || "Unknown"}
              courseColor={selectedCourse?.color || "#8C1D40"}
              theme={theme}
              hasPermission={hasPermission}
              canvasSettings={courseCanvasSettings[selectedCourseId] || {
                accessToken: "",
                webhookUrl: "https://asu-planner.app/webhook/canvas",
                connected: false,
                lastSync: null,
                syncing: false,
                syncSettings: {
                  syncAssignments: true,
                  syncGrades: true,
                  syncAnnouncements: false,
                  syncCalendar: true,
                }
              }}
              onColorChange={updateCourseColor}
              onCanvasTokenChange={updateCourseCanvasToken}
              onCanvasConnect={handleCanvasConnect}
              onCanvasDisconnect={handleCanvasDisconnect}
              onCanvasSync={handleCanvasSync}
              onCopyWebhook={copyToClipboard}
            />
          ) : (
            <div className="h-full flex items-center justify-center">
              <div className="text-center">
                <p className="text-xl mb-2" style={{ color: theme.textMuted }}>
                  No content selected
                </p>
                <p className="text-sm" style={{ color: theme.textMuted }}>
                  Select an item from the sidebar to view details
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
      <RightSidebar 
        isDarkMode={isDarkMode} 
        theme={theme} 
        assignments={getAllAssignmentsWithDueDates()}
        toggleTask={toggleTask}
        onAssignmentClick={navigateToAssignment}
      />
      </div>

      {/* Role Change Confirmation Dialog */}
      <AlertDialog 
        open={roleChangeDialog?.open || false} 
        onOpenChange={(open) => !open && setRoleChangeDialog(null)}
      >
        <AlertDialogContent style={{ backgroundColor: theme.bg, borderColor: theme.border }}>
          <AlertDialogHeader>
            <AlertDialogTitle style={{ color: theme.text }}>
              Confirm Role Change
            </AlertDialogTitle>
            <AlertDialogDescription style={{ color: theme.textSecondary }}>
              {roleChangeDialog?.personId === currentUserId ? (
                <>
                  Are you sure you want to change your role from <strong>{roleChangeDialog?.oldRole}</strong> to <strong>{roleChangeDialog?.newRole}</strong>?
                  <br /><br />
                  {(() => {
                    const currentMember = (courseMembers[selectedCourseId] || []).find(m => m.id === currentUserId);
                    return currentMember?.isOwner ? (
                      <span style={{ color: "#F59E0B" }}>
                        <strong>Warning:</strong> You will lose ownership privileges. You will no longer be able to manage members or transfer ownership. This action cannot be undone by yourself.
                      </span>
                    ) : (
                      <span style={{ color: "#F59E0B" }}>Warning: You may lose access to certain features and cannot undo this yourself.</span>
                    );
                  })()}
                </>
              ) : (
                <>
                  Are you sure you want to change {roleChangeDialog?.personName}'s role from <strong>{roleChangeDialog?.oldRole}</strong> to <strong>{roleChangeDialog?.newRole}</strong>?
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel 
              style={{ 
                backgroundColor: theme.bgSecondary, 
                color: theme.text,
                borderColor: theme.border 
              }}
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (roleChangeDialog) {
                  setCourseMembers(prev => ({
                    ...prev,
                    [selectedCourseId]: prev[selectedCourseId].map(m => {
                      if (m.id === roleChangeDialog.personId) {
                        // If owner is changing their own role, remove ownership
                        if (m.isOwner && m.id === currentUserId) {
                          return { ...m, role: roleChangeDialog.newRole, isOwner: false };
                        }
                        return { ...m, role: roleChangeDialog.newRole };
                      }
                      return m;
                    }),
                  }));
                  
                  const currentMember = (courseMembers[selectedCourseId] || []).find(m => m.id === currentUserId);
                  if (roleChangeDialog.personId === currentUserId && currentMember?.isOwner) {
                    toast.success(`Your role has been changed to ${roleChangeDialog.newRole}. You are no longer the owner.`);
                  } else {
                    toast.success(
                      roleChangeDialog.personId === currentUserId
                        ? `Your role has been changed to ${roleChangeDialog.newRole}`
                        : `${roleChangeDialog.personName}'s role updated to ${roleChangeDialog.newRole}`
                    );
                  }
                  setRoleChangeDialog(null);
                }
              }}
              style={{ 
                backgroundColor: "#8C1D40",
                color: "white"
              }}
            >
              Confirm Change
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Remove Member Confirmation Dialog */}
      <AlertDialog 
        open={removeMemberDialog?.open || false} 
        onOpenChange={(open) => !open && setRemoveMemberDialog(null)}
      >
        <AlertDialogContent style={{ backgroundColor: theme.bg, borderColor: theme.border }}>
          <AlertDialogHeader>
            <AlertDialogTitle style={{ color: theme.text }}>
              Remove Member
            </AlertDialogTitle>
            <AlertDialogDescription style={{ color: theme.textSecondary }}>
              Are you sure you want to remove <strong>{removeMemberDialog?.personName}</strong> from this course? 
              They will lose all access to course materials and assignments. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel 
              style={{ 
                backgroundColor: theme.bgSecondary, 
                color: theme.text,
                borderColor: theme.border 
              }}
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (removeMemberDialog) {
                  setCourseMembers(prev => ({
                    ...prev,
                    [selectedCourseId]: prev[selectedCourseId].filter(m => m.id !== removeMemberDialog.personId),
                  }));
                  toast.success(`${removeMemberDialog.personName} removed from course`);
                  setRemoveMemberDialog(null);
                }
              }}
              style={{ 
                backgroundColor: "#DC2626",
                color: "white"
              }}
            >
              Remove Member
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Transfer Ownership Confirmation Dialog */}
      <AlertDialog 
        open={transferOwnershipDialog?.open || false} 
        onOpenChange={(open) => !open && setTransferOwnershipDialog(null)}
      >
        <AlertDialogContent style={{ backgroundColor: theme.bg, borderColor: theme.border }}>
          <AlertDialogHeader>
            <AlertDialogTitle style={{ color: theme.text }}>
              <GraduationCap className="inline w-5 h-5 mr-2 mb-1" style={{ color: "#FFC627" }} />
              Transfer Ownership
            </AlertDialogTitle>
            <AlertDialogDescription style={{ color: theme.textSecondary }}>
              Are you sure you want to transfer ownership to <strong>{transferOwnershipDialog?.personName}</strong>?
              <br /><br />
              <span style={{ color: "#F59E0B" }}>
                <strong>Warning:</strong> You will lose ownership privileges and become an Instructor. 
                Only the new owner will be able to transfer ownership again or remove members.
              </span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel 
              style={{ 
                backgroundColor: theme.bgSecondary, 
                color: theme.text,
                borderColor: theme.border 
              }}
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (transferOwnershipDialog) {
                  setCourseMembers(prev => ({
                    ...prev,
                    [selectedCourseId]: prev[selectedCourseId].map(m => {
                      if (m.id === currentUserId) {
                        return { ...m, isOwner: false, role: "Instructor" };
                      }
                      if (m.id === transferOwnershipDialog.personId) {
                        return { ...m, isOwner: true, role: "Instructor" };
                      }
                      return m;
                    }),
                  }));
                  toast.success(`Ownership transferred to ${transferOwnershipDialog.personName}`);
                  setTransferOwnershipDialog(null);
                }
              }}
              style={{ 
                backgroundColor: "#FFC627",
                color: "#1a1a1a"
              }}
            >
              <GraduationCap className="inline w-4 h-4 mr-2" />
              Transfer Ownership
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </DndWrapper>
  );
}
