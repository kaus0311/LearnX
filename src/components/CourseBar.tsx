import { useState, useRef } from "react";
import { useDrag, useDrop } from "react-dnd";
import { Plus, Settings, Sun, Moon, Mic, MicOff, Headphones } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "./ui/dialog";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./ui/tooltip";
import { Avatar, AvatarFallback } from "./ui/avatar";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { Switch } from "./ui/switch";
import { Separator } from "./ui/separator";

interface Course {
  id: string;
  name: string;
  color: string;
  initials: string;
}

const defaultColors = [
  "#3B82F6", // blue
  "#8B5CF6", // purple
  "#EC4899", // pink
  "#10B981", // green
  "#F59E0B", // orange
  "#EF4444", // red
  "#06B6D4", // cyan
  "#8C1D40", // maroon
];

interface CourseItemProps {
  course: Course;
  index: number;
  selectedCourseId: string;
  handleCourseClick: (courseId: string) => void;
  moveCourse: (dragIndex: number, hoverIndex: number) => void;
  theme: any;
}

function CourseItem({
  course,
  index,
  selectedCourseId,
  handleCourseClick,
  moveCourse,
  theme,
}: CourseItemProps) {
  const ref = useRef<HTMLButtonElement>(null);

  const [{ isDragging }, drag] = useDrag({
    type: "COURSE",
    item: { id: course.id, index },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  const [{ isOver }, drop] = useDrop({
    accept: "COURSE",
    hover: (draggedItem: { id: string; index: number }) => {
      if (draggedItem.index !== index) {
        moveCourse(draggedItem.index, index);
        draggedItem.index = index;
      }
    },
    collect: (monitor) => ({
      isOver: monitor.isOver(),
    }),
  });

  drag(drop(ref));

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          ref={ref}
          onClick={() => handleCourseClick(course.id)}
          className={`w-12 h-12 rounded-full flex items-center justify-center transition-all hover:rounded-2xl relative ${
            selectedCourseId === course.id ? "rounded-2xl" : ""
          }`}
          style={{ 
            backgroundColor: course.color,
            opacity: isDragging ? 0.5 : 1,
            cursor: "move",
            transform: isOver ? "scale(1.05)" : "scale(1)",
          }}
        >
          <span className="text-white font-semibold text-sm">
            {course.initials}
          </span>
          {selectedCourseId === course.id && (
            <div className="absolute -left-1 top-1/2 -translate-y-1/2 w-1 h-8 bg-white rounded-r" />
          )}
        </button>
      </TooltipTrigger>
      <TooltipContent
        side="right"
        style={{
          backgroundColor: theme.bgSecondary,
          borderColor: theme.border,
          color: theme.text,
        }}
      >
        <p>{course.name}</p>
      </TooltipContent>
    </Tooltip>
  );
}

interface CourseBarProps {
  onCourseSelect?: (courseId: string) => void;
  selectedCourseId: string;
  courses: Course[];
  setCourses: (courses: Course[]) => void;
  onCourseCreate?: (course: Course) => void;
  isDarkMode: boolean;
  setIsDarkMode: (value: boolean) => void;
  theme: any;
}

export function CourseBar({ onCourseSelect, selectedCourseId, courses, setCourses, onCourseCreate, isDarkMode, setIsDarkMode, theme }: CourseBarProps) {
  const [isAddCourseOpen, setIsAddCourseOpen] = useState(false);
  const [newCourseName, setNewCourseName] = useState("");
  const [selectedColor, setSelectedColor] = useState(defaultColors[0]);
  const [isMuted, setIsMuted] = useState(false);
  const [isDeafened, setIsDeafened] = useState(false);

  const getInitials = (name: string): string => {
    const words = name.trim().split(/\s+/);
    if (words.length >= 2) {
      return (words[0][0] + words[1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  const addCourse = () => {
    if (newCourseName.trim()) {
      const newCourse: Course = {
        id: Date.now().toString(),
        name: newCourseName.trim(),
        color: selectedColor,
        initials: getInitials(newCourseName),
      };
      
      if (onCourseCreate) {
        onCourseCreate(newCourse);
      } else {
        setCourses([...courses, newCourse]);
      }
      
      setNewCourseName("");
      setSelectedColor(defaultColors[0]);
      setIsAddCourseOpen(false);
    }
  };

  const handleCourseClick = (courseId: string) => {
    onCourseSelect?.(courseId);
  };

  const moveCourse = (dragIndex: number, hoverIndex: number) => {
    const updatedCourses = [...courses];
    const [draggedCourse] = updatedCourses.splice(dragIndex, 1);
    updatedCourses.splice(hoverIndex, 0, draggedCourse);
    setCourses(updatedCourses);
  };

  return (
    <div 
      className="w-[72px] border-r flex flex-col items-center py-4 overflow-y-auto course-bar-scrollable"
      style={{ 
        backgroundColor: theme.bgTertiary,
        borderColor: theme.border
      }}
    >
      <TooltipProvider>
        <div className="flex-1 flex flex-col items-center">
          {/* Add Course Button */}
          <Dialog open={isAddCourseOpen} onOpenChange={setIsAddCourseOpen}>
            <DialogTrigger asChild>
              <div>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button 
                      className="w-12 h-12 rounded-full border-2 border-dashed hover:border-[#FFC627] flex items-center justify-center transition-all hover:rounded-2xl group mb-2"
                      style={{
                        backgroundColor: theme.bg,
                        borderColor: isDarkMode ? "#4b5563" : "#9ca3af"
                      }}
                    >
                      <Plus className="w-6 h-6 group-hover:text-[#FFC627] transition-colors" style={{ color: theme.textMuted }} />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="right" style={{ backgroundColor: theme.bgSecondary, borderColor: theme.border, color: theme.text }}>
                    <p>Add a course</p>
                  </TooltipContent>
                </Tooltip>
              </div>
            </DialogTrigger>
            <DialogContent style={{ backgroundColor: theme.bg, borderColor: theme.border, color: theme.text }} aria-describedby={undefined}>
              <DialogHeader>
                <DialogTitle style={{ color: theme.text }}>Create New Course</DialogTitle>
                <DialogDescription className="sr-only">
                  Add a new course to your planner
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 mt-4">
                <div>
                  <label className="text-sm mb-2 block" style={{ color: theme.textMuted }}>Course Name</label>
                  <Input
                    placeholder="e.g., CSE 110, Math 101"
                    value={newCourseName}
                    onChange={(e) => setNewCourseName(e.target.value)}
                    className="placeholder:text-gray-500"
                    style={{
                      borderColor: theme.border,
                      backgroundColor: theme.bgSecondary,
                      color: theme.text
                    }}
                    onKeyPress={(e) => e.key === "Enter" && addCourse()}
                  />
                </div>
                <div>
                  <label className="text-sm mb-2 block" style={{ color: theme.textMuted }}>Color</label>
                  <div className="grid grid-cols-4 gap-2">
                    {defaultColors.map((color) => (
                      <button
                        key={color}
                        onClick={() => setSelectedColor(color)}
                        className={`w-12 h-12 rounded-lg transition-all ${
                          selectedColor === color
                            ? "ring-2 ring-white ring-offset-2 scale-110"
                            : "hover:scale-105"
                        }`}
                        style={{ 
                          backgroundColor: color,
                          ringOffsetColor: theme.bg
                        }}
                      />
                    ))}
                  </div>
                </div>
                <Button
                  onClick={addCourse}
                  className="w-full bg-[#8C1D40] hover:bg-[#7a1a38] text-white"
                >
                  Create Course
                </Button>
              </div>
            </DialogContent>
          </Dialog>

          {/* Separator */}
          <div className="w-8 h-[2px] mb-2" style={{ backgroundColor: theme.border }} />

          {/* Course List */}
          <div className="space-y-2 w-full flex flex-col items-center">
            {courses.map((course, index) => (
              <CourseItem
                key={course.id}
                course={course}
                index={index}
                selectedCourseId={selectedCourseId}
                handleCourseClick={handleCourseClick}
                moveCourse={moveCourse}
                theme={theme}
              />
            ))}
          </div>
        </div>
      </TooltipProvider>
    </div>
  );
}
