# Entry to Role Module - Redesign Handoff

## Current Architecture Context
* **Framework**: React, Vite, Tailwind CSS.
* **Current State**: The `entry-module-redesign` branch is checked out and ready for breaking changes. The stable version is backed up on the `main` branch.
* **Core Components**: 
  * `EntryToRolePage.tsx`: Main layout. Handles state for active output, and switches between `ProgressDashboard`, `OutputWorkspace`, and `OutputsSummary`.
  * `EntrySidebar.tsx`: Contains the side navigation, notepad, and useful links. Pulls data from `station_outputs` in Supabase.
  * `OutputWorkspace.tsx`: The editor where users write their actual tasks (List, Text, Table).
  * `ProgressDashboard.tsx`: Displays the grid of stations and the modal to view station instructions.
* **AI Integration**: AI mentors are fully implemented via `src/lib/gemini.ts` and `src/lib/constants.ts` (over 2000 lines of system prompts for Ziv Gilad's methodology). The frontend invokes a Supabase Edge Function (`gemini-chat`) which securely talks to the Gemini API.
* **Recent Updates**: Sidebar UI simplified, orange (amber) themes replaced with primary theme colors, mobile landscape layout optimized for more vertical real estate.

## Redesign Goals
The goal is to completely align the app with the "Kit for Beginner Principals" (הערכה למנהלים מתחילים) methodology. The new functional requirements are:

1. **Complete Integration**: Embed the entire "Kit for Beginner Principals" content and methodology directly into the application.
2. **7 Stations Architecture**: The process must be divided into exactly 7 distinct stations.
3. **Literal Execution**: At each station, the principal must execute the tasks exactly as written word-for-word in the official booklet.
4. **Interactive Tools & Checklists**: The principal must activate all tools and lists sequentially (using selection menus, checkboxes, forms).
5. **AI Evaluation at Station Completion**: At the end of each station, a button will trigger an AI evaluation of the principal's execution. The AI will provide constructive feedback: what was good, what is missing, and a smart recommendation.
6. **Station-Specific Automated Analysis**: 
   - **Station 1**: Automatic analysis of the selected focuses (since tools are lists).
   - **Station 2**: Evaluation of the learning plan.
   - **Station 3**: Analysis of every interview (text or audio transcript) and observation analysis.
   - *Core Rule*: Every list or form filled within a station should be analyzed automatically without the user having to explicitly request it.
7. **Progress & Roadmap UI**: There must be a clear progress bar or roadmap showing which station the principal is currently in and the completion status of every tool/task.
8. **Contextual Mentor Assistance**: The principal must have the option to consult with the virtual Mentor for additional help while filling out any task.
9. **Recommended Questions Bank**: The list of recommended questions for interviewees should be easily accessible/visible.
10. **Forms & Templates Library**: There must be a folder/library for forms (interview forms, observation forms) that the principal can fill out digitally within the app and also download.
11. **Examples & Tips Integration**: All examples and tips from the methodology booklet must be integrated directly into the relevant stations.
12. **UI/UX Consistency**: Maintain a consistent design language and strictly keep the current color palette (the newly updated primary teal/mint theme).
