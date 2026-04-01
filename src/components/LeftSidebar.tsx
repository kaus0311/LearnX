import { useState, useRef } from "react";
import { Plus, Book, Video, Code, FileQuestion, ChevronDown, ChevronRight, Trash2, GripVertical, Users, Settings, LogOut, FileText, Bell, Award, ExternalLink, BarChart3 } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { ScrollArea } from "./ui/scroll-area";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "./ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "./ui/alert-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "./ui/dropdown-menu";
import { useDrag, useDrop } from "react-dnd";

type AssignmentType = "reading" | "quiz" | "video" | "coding" | "syllabus" | "grades" | "announcements" | "external" | "analytics";
type AssignmentStatus = "not-started" | "in-progress" | "done";

interface Assignment {
  id: string;
  name: string;
  type: AssignmentType;
  dueDate?: Date;
  status: AssignmentStatus;
  grade?: string;
  gradeEarned?: number;
  gradeMax?: number;
}

interface Module {
  id: string;
  name: string;
  assignments: Assignment[];
  collapsed: boolean;
  isCourseInfo?: boolean;
}

const assignmentTypeConfig = {
  reading: { label: "Reading", icon: Book, color: "#3B82F6" },
  quiz: { label: "Quiz", icon: FileQuestion, color: "#8B5CF6" },
  video: { label: "Video", icon: Video, color: "#10B981" },
  coding: { label: "Coding", icon: Code, color: "#F59E0B" },
  syllabus: { label: "Syllabus", icon: FileText, color: "white" },
  grades: { label: "Grades", icon: Award, color: "white" },
  announcements: { label: "Announcements", icon: Bell, color: "white" },
  external: { label: "External Website", icon: ExternalLink, color: "white" },
  analytics: { label: "Analytics", icon: BarChart3, color: "#FFC627" },
};

interface LeftSidebarProps {
  theme: any;
  selectedCourseId: string;
  selectedCourseName: string;
  selectedCourseColor: string;
  modules: Module[];
  setModules: (modules: Module[]) => void;
  onAssignmentSelect: (assignment: Assignment, moduleName: string, moduleId: string) => void;
  selectedAssignmentId?: string;
  onPeopleClick: () => void;
  onSettingsClick: () => void;
  onLeaveGroup: () => void;
  onSyllabusClick: () => void;
  onAnnouncementsClick: () => void;
  onGradesClick: () => void;
  onAnalyticsClick: () => void;
  currentUserRole: string;
  canCreateModule: boolean;
  canDeleteModule: boolean;
  canCreateAssignment: boolean;
  canDeleteAssignment: boolean;
  canReorderModules: boolean;
  canReorderAssignments: boolean;
  canViewContent: boolean;
}

const ItemTypes = {
  MODULE: 'module',
  ASSIGNMENT: 'assignment',
};

interface DraggableModuleProps {
  module: Module;
  index: number;
  theme: any;
  moveModule: (fromIndex: number, toIndex: number) => void;
  toggleModule: (id: string) => void;
  confirmDeleteModule: (id: string, name: string) => void;
  setSelectedModuleId: (id: string) => void;
  setIsAddAssignmentOpen: (open: boolean) => void;
  isAddAssignmentOpen: boolean;
  selectedModuleId: string;
  selectedAssignmentId?: string;
  onAssignmentSelect: (assignment: Assignment, moduleName: string, moduleId: string) => void;
  newAssignmentName: string;
  setNewAssignmentName: (name: string) => void;
  newAssignmentType: AssignmentType;
  setNewAssignmentType: (type: AssignmentType) => void;
  addAssignment: () => void;
  confirmDeleteAssignment: (moduleId: string, assignmentId: string, assignmentName: string) => void;
  moveAssignment: (moduleId: string, fromIndex: number, toIndex: number) => void;
  moveAssignmentBetweenModules: (sourceModuleId: string, targetModuleId: string, assignmentIndex: number, targetIndex: number) => void;
  canDeleteModule: boolean;
  canCreateAssignment: boolean;
  canDeleteAssignment: boolean;
  canReorderModules: boolean;
  canReorderAssignments: boolean;
  onSyllabusClick?: () => void;
  onGradesClick?: () => void;
  onAnnouncementsClick?: () => void;
  onAnalyticsClick?: () => void;
}

function DraggableModule({
  module,
  index,
  theme,
  moveModule,
  toggleModule,
  confirmDeleteModule,
  setSelectedModuleId,
  setIsAddAssignmentOpen,
  isAddAssignmentOpen,
  selectedModuleId,
  selectedAssignmentId,
  onAssignmentSelect,
  newAssignmentName,
  setNewAssignmentName,
  newAssignmentType,
  setNewAssignmentType,
  addAssignment,
  confirmDeleteAssignment,
  moveAssignment,
  moveAssignmentBetweenModules,
  canDeleteModule,
  canCreateAssignment,
  canDeleteAssignment,
  canReorderModules,
  canReorderAssignments,
  onSyllabusClick,
  onGradesClick,
  onAnnouncementsClick,
  onAnalyticsClick,
}: DraggableModuleProps) {
  const ref = useRef<HTMLDivElement>(null);

  const [{ isDragging }, drag] = useDrag({
    type: ItemTypes.MODULE,
    item: { index },
    canDrag: () => canReorderModules,
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  const [{ isOver, canDrop }, drop] = useDrop({
    accept: [ItemTypes.MODULE, ItemTypes.ASSIGNMENT],
    hover: (item: any) => {
      if (!ref.current) {
        return;
      }
      
      // Handle module drag and drop
      if (item.index !== undefined && !item.assignmentId) {
        const dragIndex = item.index;
        const hoverIndex = index;

        if (dragIndex === hoverIndex) {
          return;
        }

        moveModule(dragIndex, hoverIndex);
        item.index = hoverIndex;
      }
    },
    drop: (item: any) => {
      // Handle assignment drop on module header
      if (item.assignmentId && item.moduleId !== module.id) {
        // Drop at the end of the target module
        moveAssignmentBetweenModules(item.moduleId, module.id, item.index, module.assignments.length);
      }
    },
    collect: (monitor) => ({
      isOver: monitor.isOver({ shallow: true }),
      canDrop: monitor.canDrop(),
    }),
  });

  drag(drop(ref));

  return (
    <div 
      ref={ref}
      className="mb-2"
      style={{
        opacity: isDragging ? 0.5 : 1,
      }}
    >
      <div 
        className="flex items-center justify-between px-2 py-1 rounded group transition-colors"
        style={{
          backgroundColor: isOver && canDrop ? theme.bgTertiary : "transparent"
        }}
        onMouseEnter={(e) => !(isOver && canDrop) && (e.currentTarget.style.backgroundColor = theme.bgSecondary)}
        onMouseLeave={(e) => !(isOver && canDrop) && (e.currentTarget.style.backgroundColor = "transparent")}
      >
        <div className="flex items-center gap-2 flex-1">
          {canReorderModules && (
            <div 
              className="cursor-move opacity-0 group-hover:opacity-100 transition-opacity"
              style={{ color: theme.textMuted }}
            >
              <GripVertical className="w-4 h-4" />
            </div>
          )}
          <button
            onClick={() => toggleModule(module.id)}
            className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors flex-1"
          >
            {module.collapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
            <span className="uppercase text-xs tracking-wide">{module.name}</span>
          </button>
        </div>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {canCreateAssignment && (
            <Dialog open={isAddAssignmentOpen && selectedModuleId === module.id} onOpenChange={(open) => {
              setIsAddAssignmentOpen(open);
              if (open) setSelectedModuleId(module.id);
            }}>
              <DialogTrigger asChild>
                <div>
                  <button
                    onClick={() => setSelectedModuleId(module.id)}
                    className="text-gray-500 hover:text-white transition-colors p-1"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
              </DialogTrigger>
            <DialogContent className="bg-[#1a1a1a] border-gray-700 text-white" aria-describedby={undefined}>
              <DialogHeader>
                <DialogTitle className="text-white">Add Assignment to {module.name}</DialogTitle>
                <DialogDescription className="sr-only">
                  Create a new assignment for this module
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 mt-4">
                <Input
                  placeholder="Assignment name"
                  value={newAssignmentName}
                  onChange={(e) => setNewAssignmentName(e.target.value)}
                  className="border-gray-700 bg-[#2a2a2a] text-white placeholder:text-gray-500"
                  onKeyPress={(e) => e.key === "Enter" && addAssignment()}
                />
                <Select
                  value={newAssignmentType}
                  onValueChange={(value: AssignmentType) => setNewAssignmentType(value)}
                >
                  <SelectTrigger className="border-gray-700 bg-[#2a2a2a] text-white">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent className="bg-[#2a2a2a] border-gray-700 text-white">
                    {(Object.keys(assignmentTypeConfig) as AssignmentType[])
                      .filter((type) => {
                        // Show course info types only for course info module
                        const courseInfoTypes = ["syllabus", "grades", "announcements", "external", "analytics"];
                        const regularTypes = ["reading", "quiz", "video", "coding"];
                        if (module.isCourseInfo) {
                          return courseInfoTypes.includes(type);
                        } else {
                          return regularTypes.includes(type);
                        }
                      })
                      .map((type) => {
                        const config = assignmentTypeConfig[type];
                        const Icon = config.icon;
                        return (
                          <SelectItem key={type} value={type} className="text-white focus:bg-[#3a3a3a] focus:text-white">
                            <div className="flex items-center gap-2">
                              <div
                                className="w-2 h-2 rounded-full"
                                style={{ backgroundColor: config.color }}
                              />
                              <Icon className="w-4 h-4" />
                              <span>{config.label}</span>
                            </div>
                          </SelectItem>
                        );
                      })}
                  </SelectContent>
                </Select>
                <Button
                  onClick={addAssignment}
                  className="w-full bg-[#8C1D40] hover:bg-[#7a1a38] text-white"
                >
                  Add Assignment
                </Button>
              </div>
            </DialogContent>
          </Dialog>
          )}
          {canDeleteModule && !module.isCourseInfo && (
            <button
              onClick={() => confirmDeleteModule(module.id, module.name)}
              className="text-gray-500 hover:text-red-500 transition-colors p-1"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {!module.collapsed && (
        <div className="ml-4 mt-1 space-y-1">
          {module.assignments.length === 0 ? (
            <div className="text-gray-500 text-xs px-2 py-1 italic">
              No assignments yet
            </div>
          ) : (
            module.assignments.map((assignment, assignmentIndex) => (
              <DraggableAssignment
                key={assignment.id}
                assignment={assignment}
                index={assignmentIndex}
                moduleId={module.id}
                moduleName={module.name}
                theme={theme}
                moveAssignment={moveAssignment}
                moveAssignmentBetweenModules={moveAssignmentBetweenModules}
                onAssignmentSelect={onAssignmentSelect}
                selectedAssignmentId={selectedAssignmentId}
                confirmDeleteAssignment={confirmDeleteAssignment}
                canDeleteAssignment={canDeleteAssignment}
                canReorderAssignments={canReorderAssignments}
                onSyllabusClick={onSyllabusClick}
                onGradesClick={onGradesClick}
                onAnnouncementsClick={onAnnouncementsClick}
                onAnalyticsClick={onAnalyticsClick}
              />
            ))
          )}
        </div>
      )}
    </div>
  );
}

interface DraggableAssignmentProps {
  assignment: Assignment;
  index: number;
  moduleId: string;
  moduleName: string;
  theme: any;
  moveAssignment: (moduleId: string, fromIndex: number, toIndex: number) => void;
  moveAssignmentBetweenModules: (sourceModuleId: string, targetModuleId: string, assignmentIndex: number, targetIndex: number) => void;
  onAssignmentSelect: (assignment: Assignment, moduleName: string, moduleId: string) => void;
  selectedAssignmentId?: string;
  confirmDeleteAssignment: (moduleId: string, assignmentId: string, assignmentName: string) => void;
  canDeleteAssignment: boolean;
  canReorderAssignments: boolean;
  onSyllabusClick?: () => void;
  onGradesClick?: () => void;
  onAnnouncementsClick?: () => void;
  onAnalyticsClick?: () => void;
}

function DraggableAssignment({
  assignment,
  index,
  moduleId,
  moduleName,
  theme,
  moveAssignment,
  moveAssignmentBetweenModules,
  onAssignmentSelect,
  selectedAssignmentId,
  confirmDeleteAssignment,
  canDeleteAssignment,
  canReorderAssignments,
  onSyllabusClick,
  onGradesClick,
  onAnnouncementsClick,
  onAnalyticsClick,
}: DraggableAssignmentProps) {
  const ref = useRef<HTMLDivElement>(null);
  const config = assignmentTypeConfig[assignment.type];
  const Icon = config.icon;
  const isSelected = selectedAssignmentId === assignment.id;

  // Handle special course info types
  const handleClick = () => {
    if (assignment.type === "syllabus" && onSyllabusClick) {
      onSyllabusClick();
    } else if (assignment.type === "grades" && onGradesClick) {
      onGradesClick();
    } else if (assignment.type === "announcements" && onAnnouncementsClick) {
      onAnnouncementsClick();
    } else if (assignment.type === "analytics" && onAnalyticsClick) {
      onAnalyticsClick();
    } else {
      onAssignmentSelect(assignment, moduleName, moduleId);
    }
  };

  const [{ isDragging }, drag] = useDrag({
    type: ItemTypes.ASSIGNMENT,
    item: { index, moduleId, assignmentId: assignment.id },
    canDrag: () => canReorderAssignments,
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  const [{ isOver }, drop] = useDrop({
    accept: ItemTypes.ASSIGNMENT,
    hover: (item: { index: number; moduleId: string; assignmentId: string }) => {
      if (!ref.current) {
        return;
      }
      
      const dragIndex = item.index;
      const hoverIndex = index;
      const sourceModuleId = item.moduleId;
      const targetModuleId = moduleId;

      // Same assignment, no action needed
      if (item.assignmentId === assignment.id) {
        return;
      }

      // Moving within the same module
      if (sourceModuleId === targetModuleId) {
        if (dragIndex === hoverIndex) {
          return;
        }
        moveAssignment(moduleId, dragIndex, hoverIndex);
        item.index = hoverIndex;
      } else {
        // Moving between different modules
        moveAssignmentBetweenModules(sourceModuleId, targetModuleId, dragIndex, hoverIndex);
        item.moduleId = targetModuleId;
        item.index = hoverIndex;
      }
    },
    collect: (monitor) => ({
      isOver: monitor.isOver(),
    }),
  });

  drag(drop(ref));

  return (
    <div
      ref={ref}
      className="flex items-center gap-2 px-2 py-1.5 rounded transition-colors group cursor-pointer relative"
      onClick={handleClick}
      style={{
        backgroundColor: isSelected ? theme.bgSecondary : (isOver ? theme.bgTertiary : "transparent"),
        color: isSelected ? theme.text : theme.textSecondary,
        opacity: isDragging ? 0.5 : 1,
      }}
      onMouseEnter={(e) => {
        if (!isSelected && !isOver) {
          e.currentTarget.style.backgroundColor = theme.bgSecondary;
          e.currentTarget.style.color = theme.text;
        }
      }}
      onMouseLeave={(e) => {
        if (!isSelected && !isOver) {
          e.currentTarget.style.backgroundColor = "transparent";
          e.currentTarget.style.color = theme.textSecondary;
        }
      }}
    >
      {isSelected && (
        <div 
          className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 rounded-r"
          style={{ backgroundColor: config.color }}
        />
      )}
      {canReorderAssignments && (
        <div 
          className="cursor-move opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0"
          style={{ color: theme.textMuted }}
        >
          <GripVertical className="w-3 h-3" />
        </div>
      )}
      <div
        className="w-2 h-2 rounded-full flex-shrink-0"
        style={{ backgroundColor: config.color }}
      />
      <Icon className="w-4 h-4 flex-shrink-0" />
      <span className="text-sm flex-1 truncate">{assignment.name}</span>
      {canDeleteAssignment && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            confirmDeleteAssignment(moduleId, assignment.id, assignment.name);
          }}
          className="transition-colors opacity-0 group-hover:opacity-100 flex-shrink-0"
          style={{ color: theme.textMuted }}
          onMouseEnter={(e) => e.currentTarget.style.color = "#ef4444"}
          onMouseLeave={(e) => e.currentTarget.style.color = theme.textMuted}
        >
          <Trash2 className="w-3 h-3" />
        </button>
      )}
    </div>
  );
}

export function LeftSidebar({ 
  theme, 
  selectedCourseId, 
  selectedCourseName, 
  selectedCourseColor, 
  modules, 
  setModules, 
  onAssignmentSelect, 
  selectedAssignmentId, 
  onPeopleClick, 
  onSettingsClick,
  onLeaveGroup,
  onSyllabusClick,
  onAnnouncementsClick,
  onGradesClick,
  onAnalyticsClick,
  currentUserRole,
  canCreateModule,
  canDeleteModule,
  canCreateAssignment,
  canDeleteAssignment,
  canReorderModules,
  canReorderAssignments,
  canViewContent
}: LeftSidebarProps) {

  const [isAddModuleOpen, setIsAddModuleOpen] = useState(false);
  const [isAddAssignmentOpen, setIsAddAssignmentOpen] = useState(false);
  const [newModuleName, setNewModuleName] = useState("");
  const [newAssignmentName, setNewAssignmentName] = useState("");
  const [newAssignmentType, setNewAssignmentType] = useState<AssignmentType>("reading");
  const [selectedModuleId, setSelectedModuleId] = useState<string>("");
  const [courseInfoCollapsed, setCourseInfoCollapsed] = useState(false);
  const [deleteModuleDialog, setDeleteModuleDialog] = useState<{ isOpen: boolean; id: string; name: string }>({
    isOpen: false,
    id: "",
    name: "",
  });
  const [deleteAssignmentDialog, setDeleteAssignmentDialog] = useState<{ 
    isOpen: boolean; 
    moduleId: string; 
    assignmentId: string; 
    assignmentName: string;
  }>({
    isOpen: false,
    moduleId: "",
    assignmentId: "",
    assignmentName: "",
  });

  const addModule = () => {
    if (newModuleName.trim()) {
      const newModule: Module = {
        id: Date.now().toString(),
        name: newModuleName.trim(),
        assignments: [],
        collapsed: false,
      };
      setModules([...modules, newModule]);
      setNewModuleName("");
      setIsAddModuleOpen(false);
    }
  };

  const addAssignment = () => {
    if (newAssignmentName.trim() && selectedModuleId) {
      const newAssignment: Assignment = {
        id: Date.now().toString(),
        name: newAssignmentName.trim(),
        type: newAssignmentType,
        status: "not-started",
      };
      setModules(
        modules.map((module) =>
          module.id === selectedModuleId
            ? { ...module, assignments: [...module.assignments, newAssignment] }
            : module
        )
      );
      setNewAssignmentName("");
      setNewAssignmentType("reading");
      setIsAddAssignmentOpen(false);
    }
  };

  const toggleModule = (id: string) => {
    setModules(
      modules.map((module) =>
        module.id === id ? { ...module, collapsed: !module.collapsed } : module
      )
    );
  };

  const confirmDeleteModule = (id: string, name: string) => {
    setDeleteModuleDialog({ isOpen: true, id, name });
  };

  const deleteModule = () => {
    setModules(modules.filter((module) => module.id !== deleteModuleDialog.id));
    setDeleteModuleDialog({ isOpen: false, id: "", name: "" });
  };

  const confirmDeleteAssignment = (moduleId: string, assignmentId: string, assignmentName: string) => {
    setDeleteAssignmentDialog({ isOpen: true, moduleId, assignmentId, assignmentName });
  };

  const deleteAssignment = () => {
    setModules(
      modules.map((module) =>
        module.id === deleteAssignmentDialog.moduleId
          ? {
              ...module,
              assignments: module.assignments.filter((a) => a.id !== deleteAssignmentDialog.assignmentId),
            }
          : module
      )
    );
    setDeleteAssignmentDialog({ isOpen: false, moduleId: "", assignmentId: "", assignmentName: "" });
  };

  const moveModule = (fromIndex: number, toIndex: number) => {
    const updatedModules = [...modules];
    const [movedModule] = updatedModules.splice(fromIndex, 1);
    updatedModules.splice(toIndex, 0, movedModule);
    setModules(updatedModules);
  };

  const moveAssignment = (moduleId: string, fromIndex: number, toIndex: number) => {
    setModules(
      modules.map((module) => {
        if (module.id === moduleId) {
          const updatedAssignments = [...module.assignments];
          const [movedAssignment] = updatedAssignments.splice(fromIndex, 1);
          updatedAssignments.splice(toIndex, 0, movedAssignment);
          return { ...module, assignments: updatedAssignments };
        }
        return module;
      })
    );
  };

  const moveAssignmentBetweenModules = (sourceModuleId: string, targetModuleId: string, assignmentIndex: number, targetIndex: number) => {
    let assignmentToMove: Assignment | null = null;
    
    // First pass: remove assignment from source module
    const updatedModules = modules.map((module) => {
      if (module.id === sourceModuleId) {
        const updatedAssignments = [...module.assignments];
        [assignmentToMove] = updatedAssignments.splice(assignmentIndex, 1);
        return { ...module, assignments: updatedAssignments };
      }
      return module;
    });
    
    // Second pass: add assignment to target module
    const finalModules = updatedModules.map((module) => {
      if (module.id === targetModuleId && assignmentToMove) {
        const updatedAssignments = [...module.assignments];
        updatedAssignments.splice(targetIndex, 0, assignmentToMove);
        return { ...module, assignments: updatedAssignments };
      }
      return module;
    });
    
    setModules(finalModules);
  };

  return (
    <div className="border-r flex flex-col h-full w-full overflow-hidden" style={{ backgroundColor: theme.bg, borderColor: theme.border }}>
      <div className="p-4 border-b flex-shrink-0" style={{ borderColor: theme.border }}>
        <div className="flex items-center gap-2 mb-1">
          <div 
            className="w-3 h-3 rounded-full flex-shrink-0" 
            style={{ backgroundColor: selectedCourseColor }}
          />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex-1 truncate text-left hover:opacity-80 transition-opacity" style={{ color: theme.text }}>
                {selectedCourseName}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent 
              align="start"
              style={{
                backgroundColor: theme.bgSecondary,
                borderColor: theme.border,
                color: theme.text,
              }}
            >
              <DropdownMenuItem
                onClick={onSettingsClick}
                className="cursor-pointer flex items-center gap-2"
                style={{ color: theme.text }}
              >
                <Settings className="w-4 h-4" />
                <span>Settings</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator style={{ backgroundColor: theme.border }} />
              <DropdownMenuItem
                onClick={onLeaveGroup}
                className="cursor-pointer flex items-center gap-2"
                style={{ color: "#ef4444" }}
              >
                <LogOut className="w-4 h-4" />
                <span>Leave Group</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <div className="px-2 py-0.5 rounded text-xs" style={{ 
            backgroundColor: theme.bgSecondary,
            color: theme.textMuted,
            border: `1px solid ${theme.border}`
          }}>
            {currentUserRole}
          </div>
          <Button
            size="sm"
            className="h-8 w-8 p-0"
            onClick={onPeopleClick}
            style={{
              backgroundColor: theme.bgSecondary,
              color: theme.text,
              borderColor: theme.border
            }}
            title="People"
          >
            <Users className="w-4 h-4" />
          </Button>
          {canCreateModule && (
            <Dialog open={isAddModuleOpen} onOpenChange={setIsAddModuleOpen}>
              <DialogTrigger asChild>
                <Button
                  size="sm"
                  className="h-8 w-8 p-0"
                  style={{
                    backgroundColor: theme.bgSecondary,
                    color: theme.text,
                    borderColor: theme.border
                  }}
                  title="Add Module"
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </DialogTrigger>
            <DialogContent className="bg-[#1a1a1a] border-gray-700 text-white" aria-describedby={undefined}>
              <DialogHeader>
                <DialogTitle className="text-white">Create New Module</DialogTitle>
                <DialogDescription className="sr-only">
                  Create a new module for organizing assignments
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 mt-4">
                <Input
                  placeholder="Module name (e.g., Week 1, Introduction)"
                  value={newModuleName}
                  onChange={(e) => setNewModuleName(e.target.value)}
                  className="border-gray-700 bg-[#2a2a2a] text-white placeholder:text-gray-500"
                  onKeyPress={(e) => e.key === "Enter" && addModule()}
                />
                <Button
                  onClick={addModule}
                  className="w-full bg-[#8C1D40] hover:bg-[#7a1a38] text-white"
                >
                  Create Module
                </Button>
              </div>
            </DialogContent>
          </Dialog>
          )}
        </div>
        <p className="text-xs mb-3 uppercase tracking-wide" style={{ color: theme.textMuted }}>
          Modules
        </p>

      </div>

      <ScrollArea className="flex-1 px-2">
        <div className="py-2">
          {!canViewContent ? (
            <div className="text-center mt-8 px-4 space-y-2">
              <p className="text-sm" style={{ color: theme.textMuted }}>
                You need to be enrolled in this course to view content.
              </p>
              <p className="text-xs" style={{ color: theme.textMuted }}>
                Contact your instructor for access.
              </p>
            </div>
          ) : modules.length === 0 ? (
            <p className="text-center text-sm mt-8 px-4" style={{ color: theme.textMuted }}>
              No modules yet. {canCreateModule && "Create your first module to organize assignments!"}
            </p>
          ) : (
            modules.map((module, index) => (
              <DraggableModule
                key={module.id}
                module={module}
                index={index}
                theme={theme}
                moveModule={moveModule}
                toggleModule={toggleModule}
                confirmDeleteModule={confirmDeleteModule}
                setSelectedModuleId={setSelectedModuleId}
                setIsAddAssignmentOpen={setIsAddAssignmentOpen}
                isAddAssignmentOpen={isAddAssignmentOpen}
                selectedModuleId={selectedModuleId}
                selectedAssignmentId={selectedAssignmentId}
                onAssignmentSelect={onAssignmentSelect}
                newAssignmentName={newAssignmentName}
                setNewAssignmentName={setNewAssignmentName}
                newAssignmentType={newAssignmentType}
                setNewAssignmentType={setNewAssignmentType}
                addAssignment={addAssignment}
                confirmDeleteAssignment={confirmDeleteAssignment}
                moveAssignment={moveAssignment}
                moveAssignmentBetweenModules={moveAssignmentBetweenModules}
                canDeleteModule={canDeleteModule}
                canCreateAssignment={canCreateAssignment}
                canDeleteAssignment={canDeleteAssignment}
                canReorderModules={canReorderModules}
                canReorderAssignments={canReorderAssignments}
                onSyllabusClick={onSyllabusClick}
                onGradesClick={onGradesClick}
                onAnnouncementsClick={onAnnouncementsClick}
                onAnalyticsClick={onAnalyticsClick}
              />
            ))
          )}
        </div>
      </ScrollArea>

      {/* Delete Module Confirmation Dialog */}
      <AlertDialog open={deleteModuleDialog.isOpen} onOpenChange={(open) => !open && setDeleteModuleDialog({ isOpen: false, id: "", name: "" })}>
        <AlertDialogContent style={{ backgroundColor: theme.bg, borderColor: theme.border }}>
          <AlertDialogHeader>
            <AlertDialogTitle style={{ color: theme.text }}>Delete Module</AlertDialogTitle>
            <AlertDialogDescription style={{ color: theme.textSecondary }}>
              Are you sure you want to delete "{deleteModuleDialog.name}"? This will also delete all assignments within this module. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel 
              style={{ 
                backgroundColor: theme.bgSecondary, 
                borderColor: theme.border, 
                color: theme.text 
              }}
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={deleteModule}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Assignment Confirmation Dialog */}
      <AlertDialog open={deleteAssignmentDialog.isOpen} onOpenChange={(open) => !open && setDeleteAssignmentDialog({ isOpen: false, moduleId: "", assignmentId: "", assignmentName: "" })}>
        <AlertDialogContent style={{ backgroundColor: theme.bg, borderColor: theme.border }}>
          <AlertDialogHeader>
            <AlertDialogTitle style={{ color: theme.text }}>Delete Assignment</AlertDialogTitle>
            <AlertDialogDescription style={{ color: theme.textSecondary }}>
              Are you sure you want to delete "{deleteAssignmentDialog.assignmentName}"? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel 
              style={{ 
                backgroundColor: theme.bgSecondary, 
                borderColor: theme.border, 
                color: theme.text 
              }}
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={deleteAssignment}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}