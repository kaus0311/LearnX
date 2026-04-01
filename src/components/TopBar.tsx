import { User } from "lucide-react";
import { Avatar, AvatarFallback } from "./ui/avatar";

export function TopBar() {
  return (
    <div className="h-16 bg-[#0f0f0f] border-b border-gray-800 flex items-center justify-between px-6 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-[#2a2a2a] rounded flex items-center justify-center border border-gray-700">
          <span className="text-2xl">📝</span>
        </div>
        <h1 className="text-white">ASU Planner</h1>
      </div>
      <div className="flex items-center gap-3">
        <span className="text-white">Account</span>
        <Avatar className="bg-[#2a2a2a] border-2 border-gray-700">
          <AvatarFallback className="bg-[#2a2a2a] text-white">
            <User className="w-5 h-5" />
          </AvatarFallback>
        </Avatar>
      </div>
    </div>
  );
}
