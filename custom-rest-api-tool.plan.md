# Custom REST API Tool Integration - Feature Plan

## Overview
Add a new "Custom REST API" tool type to Intervo's workflow playground, allowing users to configure and call external REST APIs during agent interactions.

## Status: COMPLETED

All major components have been implemented. The feature is ready for testing.

## Current State Analysis

### Frontend Stack
- **Framework**: Next.js 15.3.0 with React 18.3.1
- **Canvas**: @xyflow/react (React Flow) v12.3.5
- **UI Components**: Radix UI, NextUI, Tailwind CSS
- **State**: React Context + useReducer (AgentContext)

### Backend Stack
- **Runtime**: Node.js + Express
- **Database**: MongoDB with Mongoose
- **Tool Protocol**: MCP (Model Context Protocol) via @modelcontextprotocol/sdk
- **Existing Tool Types**: calendly, google-calendar, outlook-calendar, apple-calendar
- **LLM Integration**: Groq (default), OpenAI with LangChain for function calling

## Implementation Summary

### Completed Tasks

1. **CustomRESTTool MongoDB Model** ✅
   - File: `packages/intervo-backend/models/CustomRESTTool.js`
   - Fields: name, description, httpMethod, endpointUrl, timeout, agentMessage, auth (no-auth/basic-auth/api-key), parameters, requestBody, customHeaders
   - Usage tracking and timestamps included

2. **RESTTool.js Class** ✅
   - File: `packages/intervo-backend/tools/RESTTool.js`
   - Handles HTTP requests (GET, POST, PUT, PATCH, DELETE)
   - Supports authentication: No Auth, Basic Auth, API Key (with Bearer token option)
   - Generates OpenAI function schema for LLM tool calling
   - Executes requests with timeout and error handling

3. **API Routes** ✅
   - File: `packages/intervo-backend/routes/customRESTToolRouter.js`
   - Endpoints:
     - GET `/custom-rest-tools` - List all custom REST tools
     - GET `/custom-rest-tools/:toolId` - Get single tool
     - POST `/custom-rest-tools` - Create new tool
     - PUT `/custom-rest-tools/:toolId` - Update tool
     - DELETE `/custom-rest-tools/:toolId` - Delete (deactivate) tool
     - POST `/custom-rest-tools/:toolId/test` - Test tool execution

4. **ToolManager Updates** ✅
   - File: `packages/intervo-backend/services/ToolManager.js`
   - Added `loadCustomRESTTools()` method
   - Added `isRESTTool()` method to detect custom REST tools
   - Added `createRESTTool()` method to instantiate RESTTool from config

5. **Frontend Modal Component** ✅
   - File: `packages/intervo-frontend/src/components/tools/CustomRESTAPIModal.jsx`
   - Three tabs: Settings, Authentication, Parameters & Request
   - Settings: Tool Name, Description, HTTP Method, Timeout, Endpoint URL, Agent Message
   - Authentication: No Auth, Basic Auth (username/password), API Key (header name, bearer token toggle)
   - Parameters: Dynamic parameter list with name, type (String/Number/Boolean), description, required toggle
   - Request Body: JSON schema textarea
   - Custom Headers: Dynamic key-value pairs

6. **ContextMenu Integration** ✅
   - File: `packages/intervo-frontend/src/app/(workspace)/[workspaceid]/agent/(agent)/[slug]/playground/canvas/components/ContextMenu.jsx`
   - Added "+ Custom REST API" option to Tools tab
   - Triggers modal via `onCustomRESTAPI` callback

7. **Canvas Page Updates** ✅
   - File: `packages/intervo-frontend/src/app/(workspace)/[workspaceid]/agent/(agent)/[slug]/playground/canvas/page.js`
   - Integrated CustomRESTAPIModal component
   - Added `handleSaveCustomRESTAPI` function to save tool to backend and update node settings
   - Added `handleCustomRESTAPI` function to open modal

8. **LLM Integration (OpenAI Function Calling)** ✅
   - File: `packages/intervo-backend/services/openaiService.js` (new)
   - Supports OpenAI function calling format
   - Handles tool call responses and executes tools
   - File: `packages/intervo-backend/agents/BaseAgent.js` (updated)
   - `getToolDefinitions()` - Generates OpenAI function schemas from available tools
   - `executeToolFromCall()` - Executes tool based on LLM tool call
   - `buildPromptWithToolResults()` - Builds prompt with tool results for final response
   - Updated `process()` method to use OpenAI with function calling when tools are available
   - Updated `getAIService()` to route to OpenAI service when tools are present

9. **Server.js Route Registration** ✅
   - Added `customRESTToolRouter` import and registration at `/custom-rest-tools`

## Files Created/Modified

### New Files
- `packages/intervo-backend/models/CustomRESTTool.js`
- `packages/intervo-backend/tools/RESTTool.js`
- `packages/intervo-backend/routes/customRESTToolRouter.js`
- `packages/intervo-backend/services/openaiService.js`
- `packages/intervo-frontend/src/components/tools/CustomRESTAPIModal.jsx`

### Modified Files
- `packages/intervo-backend/services/ToolManager.js`
- `packages/intervo-backend/agents/BaseAgent.js`
- `packages/intervo-backend/server.js`
- `packages/intervo-frontend/src/app/(workspace)/[workspaceid]/agent/(agent)/[slug]/playground/canvas/components/ContextMenu.jsx`
- `packages/intervo-frontend/src/app/(workspace)/[workspaceid]/agent/(agent)/[slug]/playground/canvas/page.js`

## Environment Variables Required
- `OPENAI_API_KEY` - Required for LLM function calling with OpenAI

## Testing Checklist
- [ ] Create a Custom REST API tool via the UI
- [ ] Test the tool API endpoint (POST /custom-rest-tools)
- [ ] Verify tool appears in the tools list
- [ ] Add tool to an agent node in the workflow canvas
- [ ] Test LLM tool calling with a sample API (e.g., JSONPlaceholder)
- [ ] Verify authentication methods work (No Auth, Basic Auth, API Key)
- [ ] Test query parameters and request body handling
- [ ] Verify tool execution results are passed back to LLM

## Known Limitations
- OAuth authentication not implemented (out of scope per user decision)
- Workspace ID is hardcoded as "default-workspace" in frontend - needs proper workspace context
- Custom REST API tools are stored in a separate collection from the main Tool model
- Error handling in UI could be improved with toast notifications
- Tool testing feature in modal not yet implemented

## Next Steps
1. Test the end-to-end flow with a sample REST API
2. Add proper workspace context to frontend API calls
3. Add success/error notifications in UI
4. Consider adding tool templates for common APIs
5. Add tool execution history and logging UI
