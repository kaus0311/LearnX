# Enhanced Grades and Settings Features

## Overview
This update adds comprehensive grade management with Canvas LMS integration and course customization settings.

## New Features

### 1. Enhanced Grades View

#### Grade Breakdown by Module
- **Module Summary**: See total points earned and percentage for each module
- **Assignment Details**: View individual assignment grades with points (earned/max) and percentages
- **Color-coded Indicators**: Assignment types are marked with colored dots (blue=reading, purple=quiz, green=video, orange=coding)

#### Canvas Grade Passback (Instructor Only)
- **Per-Assignment Control**: Toggle Canvas sync for each individual assignment
- **Visual Indicators**: Checkboxes next to assignments show which grades will sync to Canvas
- **Real-time Feedback**: Toast notifications confirm when passback settings change

#### Overall Grade Calculation
- **Weighted Grades**: Automatic calculation based on assignment type weightages
- **Progress Bars**: Visual representation of performance by assignment type
- **Percentage Display**: Clear percentage and points display for each category

### 2. Course Settings View

#### Course Appearance
- **Color Customization**: Choose from 10 preset colors or use a custom color picker
- **Visual Preview**: See the color change reflected immediately in the course icon
- **ASU Colors Included**: Maroon (#8C1D40) and Gold (#FFC627) available as presets

#### Canvas LMS Integration (Instructor Only)
- **Access Token Management**: Securely store Canvas API tokens per course
- **Connection Status**: Visual indicator showing if Canvas is connected
- **Webhook Configuration**: Copy webhook URL for Canvas integration
- **Manual Sync**: Trigger immediate sync of grades and assignments
- **Last Sync Timestamp**: See when the last synchronization occurred
- **Sync Animation**: Loading indicator during sync operations

### 3. Permission System
- **Instructor-Only Features**:
  - Modify assignment weightages
  - Configure Canvas integration
  - Toggle Canvas passback for assignments
  - Change course colors
  
- **All Users Can View**:
  - Their own grades
  - Module breakdowns
  - Assignment scores
  - Overall grade percentages

## How to Use

### Setting Up Canvas Integration

1. **Navigate to Settings**
   - Click the three-dot menu in the left sidebar
   - Select "Settings"

2. **Enter Canvas Access Token**
   - Generate a token from your Canvas account settings
   - Paste it into the "Canvas Access Token" field
   - Click "Connect"

3. **Configure Webhook (Optional)**
   - Copy the webhook URL
   - Add it to your Canvas course settings for real-time updates

4. **Enable Grade Passback**
   - Go to the Grades view
   - Check the boxes next to assignments you want to sync
   - Grades will automatically sync to Canvas when configured

### Changing Course Color

1. **Open Course Settings**
   - Navigate to Settings from the sidebar menu

2. **Select a Color**
   - Click any preset color to apply it instantly
   - Or use the custom color picker for a specific shade

3. **See Changes Immediately**
   - The course icon in the CourseBar updates in real-time

### Viewing Detailed Grades

1. **Access Grades View**
   - Click "Grades" in the Course Info module

2. **View Module Breakdown**
   - See each module with total points and percentage
   - Expand to view individual assignments

3. **Check Canvas Sync Status** (Instructors)
   - Checked boxes indicate assignments syncing to Canvas
   - Click to toggle sync on/off

## Technical Details

### Data Structure

#### Assignment with Canvas Passback
```typescript
interface Assignment {
  id: string;
  name: string;
  type: AssignmentType;
  gradeEarned?: number;
  gradeMax?: number;
  canvasPassback?: boolean;  // NEW: Controls Canvas sync
}
```

#### Course Canvas Settings
```typescript
interface CourseCanvasSettings {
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
}
```

### Components

- **GradesView.tsx**: Comprehensive grades display with module breakdown
- **SettingsView.tsx**: Course customization and Canvas integration
- **App.tsx**: Enhanced with Canvas state management and grade passback logic

### State Management

- `courseCanvasSettings`: Per-course Canvas configuration
- `canvasPassback`: Per-assignment sync toggle
- `courseColor`: Customizable course colors

## Security Notes

- Access tokens are stored in component state (in production, use secure backend storage)
- Tokens are never displayed in plain text after connection
- Webhook URLs are read-only to prevent accidental changes

## Future Enhancements

- Backend API integration for Canvas LMS
- Automatic grade sync on assignment updates
- Batch operations for Canvas passback
- Grade import from Canvas
- Assignment creation from Canvas courses
