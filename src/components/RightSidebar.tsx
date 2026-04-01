import { useState, useRef, useEffect } from "react";
import { Calendar } from "./ui/calendar";
import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import { CheckCircle2, Circle, Book, Video, Code, FileQuestion, Send, Bot, CalendarDays, Sparkles } from "lucide-react";
import { Resizable } from "re-resizable";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Avatar, AvatarFallback } from "./ui/avatar";

interface Task {
  id: string;
  title: string;
  dueDate: Date;
  completed: boolean;
  type: "reading" | "quiz" | "video" | "coding";
}

const assignmentTypeConfig = {
  reading: { label: "Reading", icon: Book, color: "#3B82F6" },
  quiz: { label: "Quiz", icon: FileQuestion, color: "#8B5CF6" },
  video: { label: "Video", icon: Video, color: "#10B981" },
  coding: { label: "Coding", icon: Code, color: "#F59E0B" },
};

interface RightSidebarProps {
  isDarkMode: boolean;
  theme: any;
  assignments: Array<{
    id: string;
    title: string;
    dueDate: Date;
    completed: boolean;
    type: "reading" | "quiz" | "video" | "coding";
    courseId: string;
    courseName: string;
  }>;
  toggleTask: (assignmentId: string) => void;
  onAssignmentClick: (assignmentId: string, courseId: string) => void;
}

interface Message {
  id: string;
  content: string;
  role: "user" | "assistant";
  timestamp: Date;
}

export function RightSidebar({ isDarkMode, theme, assignments, toggleTask, onAssignmentClick }: RightSidebarProps) {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const chatScrollRef = useRef<HTMLDivElement>(null);
  const [inputMessage, setInputMessage] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      content: "Hey Kaustubh, how can I help you with this course?",
      role: "assistant",
      timestamp: new Date(),
    },
  ]);
  // Use assignments from props
  const tasks = assignments;

  const upcomingTasks = tasks
    .filter((task) => !task.completed)
    .sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime());

  const isOverdue = (dueDate: Date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return dueDate < today;
  };

  // Get tasks for calendar dates
  const getTasksForDate = (date: Date) => {
    return tasks.filter(
      (task) =>
        task.dueDate.toDateString() === date.toDateString() && !task.completed
    );
  };

  const handleDateSelect = (newDate: Date | undefined) => {
    setDate(newDate);
    if (newDate) {
      const tasksOnDate = getTasksForDate(newDate);
      if (tasksOnDate.length > 0) {
        // Scroll to the first task on this date (optional enhancement)
        console.log(`Tasks on ${newDate.toDateString()}:`, tasksOnDate);
      }
    }
  };



  const sendMessage = () => {
    if (!inputMessage.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      content: inputMessage,
      role: "user",
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputMessage("");

    // Simulate AI response
    setTimeout(() => {
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: "I'm here to help with your studies! I can assist with understanding course materials, answering questions, or helping you prepare for exams.",
        role: "assistant",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, aiMessage]);
      
      // Scroll to bottom after AI response
      setTimeout(() => {
        if (chatScrollRef.current) {
          chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
        }
      }, 100);
    }, 1000);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <Resizable
      defaultSize={{
        width: 320,
        height: "100%",
      }}
      minWidth={280}
      maxWidth={600}
      enable={{
        top: false,
        right: false,
        bottom: false,
        left: true,
        topRight: false,
        bottomRight: false,
        bottomLeft: false,
        topLeft: false,
      }}
      handleStyles={{
        left: {
          width: "4px",
          left: "-2px",
          cursor: "ew-resize",
        },
      }}
      handleClasses={{
        left: "hover:bg-[#FFC627] transition-colors",
      }}
      className="right-sidebar-container border-l flex flex-col h-full"
      style={{ backgroundColor: theme.bg, borderColor: theme.border }}
    >
      <style>
        {`
          .right-sidebar-scroll {
            scrollbar-width: none;
          }
          .right-sidebar-scroll::-webkit-scrollbar {
            width: 12px;
          }
          .right-sidebar-scroll::-webkit-scrollbar-track {
            background: transparent;
            border-radius: 6px;
          }
          .right-sidebar-scroll::-webkit-scrollbar-thumb {
            background-color: transparent;
            border-radius: 6px;
            border: 3px solid transparent;
          }
          .right-sidebar-container:hover .right-sidebar-scroll {
            scrollbar-width: thin;
            scrollbar-color: #2a2a2a ${theme.bgSecondary};
          }
          .right-sidebar-container:hover .right-sidebar-scroll::-webkit-scrollbar-track {
            background: ${theme.bgSecondary};
          }
          .right-sidebar-container:hover .right-sidebar-scroll::-webkit-scrollbar-thumb {
            background-color: #2a2a2a;
            border: 3px solid ${theme.bgSecondary};
          }
          .right-sidebar-container:hover .right-sidebar-scroll::-webkit-scrollbar-thumb:hover {
            background-color: #3a3a3a;
          }
          
          /* Tab styling */
          button[data-state="inactive"]:hover {
            opacity: 0.75 !important;
          }
        `}
      </style>
      
      <Tabs defaultValue="calendar" className="flex flex-col h-full">
        <TabsList 
          className="w-full grid grid-cols-2 rounded-none border-b h-11 p-0 gap-0" 
          style={{ backgroundColor: theme.bg, borderColor: theme.border }}
        >
          <TabsTrigger 
            value="calendar" 
            className="data-[state=active]:bg-transparent data-[state=inactive]:opacity-50 rounded-none h-full flex items-center justify-center gap-2 px-4 transition-opacity"
            style={{
              color: theme.text,
            }}
          >
            <CalendarDays className="w-4 h-4" />
            <span>Calendar</span>
          </TabsTrigger>
          <TabsTrigger 
            value="ai"
            className="data-[state=active]:bg-transparent data-[state=inactive]:opacity-50 rounded-none h-full flex items-center justify-center gap-2 px-4 transition-opacity"
            style={{
              color: theme.text,
            }}
          >
            <Sparkles className="w-4 h-4" />
            <span>AI</span>
          </TabsTrigger>
        </TabsList>

        {/* Calendar Tab */}
        <TabsContent value="calendar" className="flex-1 overflow-hidden mt-0 data-[state=active]:flex data-[state=active]:flex-col">
          <div 
            ref={scrollContainerRef}
            className="right-sidebar-scroll flex-1 min-h-0 overflow-y-auto overflow-x-hidden"
          >
            <div>
              <div className="px-4 pt-4 pb-3 border-b" style={{ borderColor: theme.border }}>
        <style>
          {`
            .custom-calendar {
              width: 100%;
            }
            .calendar-header {
              display: flex;
              justify-content: space-between;
              align-items: center;
              margin-bottom: 1rem;
              padding: 0 0.25rem;
            }
            .calendar-nav-button {
              background: none;
              border: none;
              cursor: pointer;
              padding: 0.25rem;
              color: ${theme.text};
              transition: transform 0.2s;
            }
            .calendar-nav-button:hover {
              transform: scale(1.2);
            }
            .calendar-grid {
              display: grid;
              grid-template-columns: repeat(7, 1fr);
              gap: 0.125rem;
            }
            .calendar-weekday {
              font-size: 0.6875rem;
              color: ${theme.textMuted};
              font-weight: 500;
              text-align: center;
              padding: 0.25rem 0;
              margin-bottom: 0.25rem;
            }
            .calendar-day {
              aspect-ratio: 1;
              display: flex;
              align-items: center;
              justify-content: center;
              position: relative;
            }
            .calendar-day-button {
              width: 1.5rem;
              height: 1.5rem;
              border-radius: 50%;
              border: none;
              background: none;
              cursor: pointer;
              display: flex;
              align-items: center;
              justify-content: center;
              font-size: 0.8125rem;
              color: ${theme.textSecondary};
              transition: all 0.2s;
              position: relative;
            }
            .calendar-day-button:hover:not(:disabled) {
              background-color: ${theme.bgTertiary};
              transform: scale(1.1);
            }
            .calendar-day-button.today:not(.selected) {
              font-weight: 600;
              color: ${theme.text};
              outline: 2px solid ${isDarkMode ? '#4a4a4a' : '#d0d0d0'};
              outline-offset: -2px;
            }
            .calendar-day-button.selected {
              background-color: ${isDarkMode ? '#ffffff' : '#000000'};
              color: ${isDarkMode ? '#000000' : '#ffffff'};
              box-shadow: 0 0 0 2px ${isDarkMode ? '#ffffff50' : '#00000050'};
            }
            .calendar-day-button.selected:hover {
              background-color: ${isDarkMode ? '#e0e0e0' : '#333333'};
            }
            .calendar-day-button.has-task {
              font-weight: 600;
            }
            .calendar-day-button:disabled {
              opacity: 0;
              cursor: default;
              pointer-events: none;
            }
            .calendar-task-dot {
              position: absolute;
              bottom: 1px;
              left: 50%;
              transform: translateX(-50%);
              width: 4px;
              height: 4px;
              border-radius: 50%;
              box-shadow: 0 0 3px currentColor;
            }
          `}
        </style>
        <div className="rounded-md border p-3" style={{ backgroundColor: theme.bgSecondary, borderColor: theme.border }}>
          {(() => {
            const currentDate = date || new Date();
            const year = currentDate.getFullYear();
            const month = currentDate.getMonth();
            
            const firstDay = new Date(year, month, 1);
            const lastDay = new Date(year, month + 1, 0);
            const startingDayOfWeek = firstDay.getDay();
            const daysInMonth = lastDay.getDate();
            
            const days = [];
            for (let i = 0; i < startingDayOfWeek; i++) {
              days.push(null);
            }
            for (let i = 1; i <= daysInMonth; i++) {
              days.push(i);
            }
            
            const monthNames = ["January", "February", "March", "April", "May", "June",
                               "July", "August", "September", "October", "November", "December"];
            
            return (
              <div className="custom-calendar">
                <div className="calendar-header">
                  <button
                    className="calendar-nav-button"
                    onClick={() => setDate(new Date(year, month - 1, 1))}
                  >
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                      <path d="M10 12L6 8l4-4" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </button>
                  <span style={{ color: theme.text, fontWeight: 500 }}>
                    {monthNames[month]} {year}
                  </span>
                  <button
                    className="calendar-nav-button"
                    onClick={() => setDate(new Date(year, month + 1, 1))}
                  >
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                      <path d="M6 12l4-4-4-4" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </button>
                </div>
                
                <div className="calendar-grid">
                  {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(day => (
                    <div key={day} className="calendar-weekday">{day}</div>
                  ))}
                  
                  {days.map((day, index) => {
                    if (day === null) {
                      return <div key={`empty-${index}`} className="calendar-day" />;
                    }
                    
                    const dayDate = new Date(year, month, day);
                    const isToday = dayDate.toDateString() === new Date().toDateString();
                    const isSelected = date && dayDate.toDateString() === date.toDateString();
                    const tasksForDate = getTasksForDate(dayDate);
                    const firstTask = tasksForDate[0];
                    const config = firstTask ? assignmentTypeConfig[firstTask.type] : null;
                    
                    return (
                      <div key={day} className="calendar-day">
                        <button
                          className={`calendar-day-button ${isToday ? 'today' : ''} ${isSelected ? 'selected' : ''} ${config ? 'has-task' : ''}`}
                          onClick={() => handleDateSelect(dayDate)}
                        >
                          {day}
                          {config && (
                            <div
                              className="calendar-task-dot"
                              style={{ backgroundColor: config.color }}
                            />
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}
        </div>
      </div>
          <div className="p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 style={{ color: theme.text }}>
                {date && date.toDateString() !== new Date().toDateString() 
                  ? `Due for ${date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`
                  : 'Upcoming Tasks'}
              </h3>
              {date && date.toDateString() !== new Date().toDateString() && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setDate(new Date())}
                  className="h-7 px-2 text-xs hover:bg-opacity-10"
                  style={{ 
                    color: theme.textMuted,
                    backgroundColor: 'transparent'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = theme.bgTertiary;
                    e.currentTarget.style.color = theme.text;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                    e.currentTarget.style.color = theme.textMuted;
                  }}
                >
                  Jump to today
                </Button>
              )}
            </div>
          <div className="space-y-2">
            {(() => {
              const today = new Date();
              today.setHours(0, 0, 0, 0);
              const selectedDate = date ? new Date(date) : today;
              selectedDate.setHours(0, 0, 0, 0);
              
              // If a specific date other than today is selected, filter tasks for that date
              const tasksToShow = selectedDate.getTime() !== today.getTime()
                ? tasks.filter((task) => {
                    const taskDate = new Date(task.dueDate);
                    taskDate.setHours(0, 0, 0, 0);
                    return taskDate.getTime() === selectedDate.getTime() && !task.completed;
                  })
                : upcomingTasks;
              
              return tasksToShow.length === 0 ? (
                <p className="text-center text-sm mt-8" style={{ color: theme.textMuted }}>
                  {selectedDate.getTime() !== today.getTime() 
                    ? 'No tasks due on this date!'
                    : 'No upcoming tasks!'}
                </p>
              ) : (
                tasksToShow.map((task) => {
                const config = assignmentTypeConfig[task.type];
                const Icon = config.icon;
                return (
                  <Card
                    key={task.id}
                    className="p-3 border hover:shadow-md transition-all cursor-pointer"
                    style={{ 
                      backgroundColor: theme.bgSecondary, 
                      borderColor: theme.border 
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = theme.bgTertiary}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = theme.bgSecondary}
                    onClick={() => onAssignmentClick(task.id, task.courseId)}
                  >
                    <div className="flex items-start gap-2">
                      <div
                        className="w-4 h-4 rounded-full flex-shrink-0 mt-0.5"
                        style={{ backgroundColor: config.color }}
                      />
                      <div className="flex-1">
                        <div className="flex items-center gap-1.5 mb-1">
                          <Icon className="w-4 h-4" style={{ color: theme.textMuted }} />
                          <p className={`text-sm ${task.completed ? "line-through" : ""}`} style={{ color: task.completed ? theme.textMuted : theme.text }}>
                            {task.title}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <p className="text-xs" style={{ color: theme.textMuted }}>
                            {task.courseName} • {task.dueDate.toLocaleDateString()}
                          </p>
                          {isOverdue(task.dueDate) && !task.completed && (
                            <span className="text-xs" style={{ color: "#EF4444" }}>
                              Overdue
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </Card>
                );
              }));
            })()}
          </div>

          <h3 className="mt-6 mb-3" style={{ color: theme.text }}>Completed</h3>
          <div className="space-y-2">
            {tasks.filter((task) => task.completed).length === 0 ? (
              <p className="text-center text-sm mt-4" style={{ color: theme.textMuted }}>
                No completed tasks yet.
              </p>
            ) : (
              tasks.filter((task) => task.completed).map((task) => {
                const config = assignmentTypeConfig[task.type];
                const Icon = config.icon;
                return (
                  <Card
                    key={task.id}
                    className="p-3 border cursor-pointer opacity-60 hover:opacity-80 transition-all"
                    style={{ 
                      backgroundColor: theme.bgSecondary, 
                      borderColor: theme.border 
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = theme.bgTertiary}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = theme.bgSecondary}
                    onClick={() => onAssignmentClick(task.id, task.courseId)}
                  >
                    <div className="flex items-start gap-2">
                      <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <div className="flex items-center gap-1.5">
                          <Icon className="w-4 h-4" style={{ color: theme.textMuted }} />
                          <p className="text-sm line-through" style={{ color: theme.textMuted }}>{task.title}</p>
                        </div>
                        <p className="text-xs mt-1" style={{ color: theme.textMuted }}>
                          {task.courseName} • {task.dueDate.toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </Card>
                );
              })
            )}
          </div>
          </div>
            </div>
          </div>
        </TabsContent>

        {/* AI Tab */}
        <TabsContent value="ai" className="flex-1 overflow-hidden mt-0 data-[state=active]:flex data-[state=active]:flex-col">
          <div className="flex-1 flex flex-col h-full overflow-hidden">
            {/* Chat Messages */}
            <div 
              ref={chatScrollRef}
              className="right-sidebar-scroll flex-1 overflow-y-auto overflow-x-hidden p-4 space-y-4"
            >
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  {message.role === "user" ? (
                    <div
                      className="max-w-[80%] rounded-lg p-3 rounded-tr-none"
                      style={{
                        backgroundColor: theme.bgSecondary,
                        color: theme.text,
                      }}
                    >
                      <p className="text-sm">{message.content}</p>
                    </div>
                  ) : (
                    <div className="w-full">
                      <p className="text-sm" style={{ color: theme.text }}>
                        {message.content}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Input Area */}
            <div className="p-4 border-t" style={{ borderColor: theme.border }}>
              <div className="flex gap-2">
                <Input
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Ask me anything..."
                  className="flex-1"
                  style={{
                    backgroundColor: theme.bgSecondary,
                    borderColor: theme.border,
                    color: theme.text,
                  }}
                />
                <Button
                  onClick={sendMessage}
                  size="icon"
                  className="flex-shrink-0"
                  style={{
                    backgroundColor: "#8C1D40",
                    color: "white",
                  }}
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </Resizable>
  );
}
