import { Sun, Moon, Settings, LogOut, GraduationCap, BookOpen } from "lucide-react";
import { Avatar, AvatarFallback } from "./ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";

interface ProfileSectionProps {
  theme: any;
  isDarkMode: boolean;
  setIsDarkMode: (value: boolean) => void;
  isStudentView: boolean;
  setIsStudentView: (value: boolean) => void;
  currentUser: {
    id: string;
    name: string;
    email: string;
    initials: string;
    color: string;
  };
}

export function ProfileSection({ theme, isDarkMode, setIsDarkMode, isStudentView, setIsStudentView, currentUser }: ProfileSectionProps) {
  return (
    <div 
      className="flex-shrink-0 p-3 border-t flex items-center gap-3"
      style={{ 
        backgroundColor: theme.bgSecondary,
        borderColor: theme.border
      }}
    >
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button className="flex items-center gap-3 flex-1 min-w-0 rounded p-1 -m-1 transition-colors hover:bg-opacity-50"
            style={{
              backgroundColor: "transparent"
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = theme.bgTertiary}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
          >
            <Avatar className="w-10 h-10 flex-shrink-0">
              <AvatarFallback 
                className="text-white"
                style={{ backgroundColor: currentUser.color }}
              >
                {currentUser.initials}
              </AvatarFallback>
            </Avatar>

            <div className="flex-1 min-w-0 text-left">
              <p className="text-sm truncate" style={{ color: theme.text }}>{currentUser.name}</p>
              <p className="text-xs truncate" style={{ color: theme.textMuted }}>{currentUser.email}</p>
            </div>
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent 
          align="end" 
          side="top"
          className="w-56"
          style={{
            backgroundColor: theme.bgSecondary,
            borderColor: theme.border,
            color: theme.text,
          }}
        >
          <DropdownMenuItem
            onClick={() => setIsStudentView(!isStudentView)}
            className="cursor-pointer"
            style={{
              color: theme.text,
            }}
          >
            {isStudentView ? (
              <>
                <BookOpen className="mr-2 h-4 w-4" />
                <span>Back to Instructor</span>
              </>
            ) : (
              <>
                <GraduationCap className="mr-2 h-4 w-4" />
                <span>Switch to Student View</span>
              </>
            )}
          </DropdownMenuItem>
          <DropdownMenuSeparator style={{ backgroundColor: theme.border }} />
          <DropdownMenuItem
            className="cursor-pointer"
            style={{
              color: theme.text,
            }}
          >
            <Settings className="mr-2 h-4 w-4" />
            <span>Settings</span>
          </DropdownMenuItem>
          <DropdownMenuItem
            className="cursor-pointer"
            style={{
              color: theme.text,
            }}
          >
            <LogOut className="mr-2 h-4 w-4" />
            <span>Sign Out</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <button
        onClick={() => setIsDarkMode(!isDarkMode)}
        className="p-1.5 rounded transition-colors flex-shrink-0"
        style={{
          backgroundColor: "transparent"
        }}
        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = theme.bgTertiary}
        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
        title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
      >
        {isDarkMode ? (
          <Sun className="w-4 h-4" style={{ color: theme.textMuted }} />
        ) : (
          <Moon className="w-4 h-4" style={{ color: theme.textMuted }} />
        )}
      </button>
    </div>
  );
}
