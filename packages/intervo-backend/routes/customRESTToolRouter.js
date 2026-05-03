const express = require("express");
const router = express.Router();
const CustomRESTTool = require("../models/CustomRESTTool");
const authenticateUser = require("../lib/authMiddleware");

router.use(authenticateUser);

// Get all Custom REST API tools for the user's workspace
router.get("/", async (req, res) => {
  try {
    const { workspaceId, agentId } = req.query;
    const filter = { user: req.user._id, isActive: true };

    if (workspaceId) filter.workspace = workspaceId;
    if (agentId) filter.agent = agentId;

    const tools = await CustomRESTTool.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, tools });
  } catch (error) {
    console.error("Error fetching Custom REST API tools:", error);
    res.status(500).json({ success: false, error: "Failed to fetch tools" });
  }
});

// Get a single Custom REST API tool by ID
router.get("/:toolId", async (req, res) => {
  try {
    const tool = await CustomRESTTool.findOne({
      toolId: req.params.toolId,
      user: req.user._id,
      isActive: true
    });

    if (!tool) {
      return res.status(404).json({ success: false, error: "Tool not found" });
    }

    res.json({ success: true, tool });
  } catch (error) {
    console.error("Error fetching Custom REST API tool:", error);
    res.status(500).json({ success: false, error: "Failed to fetch tool" });
  }
});

// Create a new Custom REST API tool
router.post("/", async (req, res) => {
  try {
    const {
      name,
      description,
      agentId,
      workspaceId,
      httpMethod,
      endpointUrl,
      timeout,
      agentMessage,
      auth,
      parameters,
      requestBody,
      customHeaders
    } = req.body;

    if (!name || !endpointUrl || !agentId || !workspaceId) {
      return res.status(400).json({
        success: false,
        error: "Missing required fields: name, endpointUrl, agentId, workspaceId"
      });
    }

    const tool = new CustomRESTTool({
      name,
      description,
      user: req.user._id,
      workspace: workspaceId,
      agent: agentId,
      httpMethod: httpMethod || 'GET',
      endpointUrl,
      timeout: timeout || 30000,
      agentMessage,
      auth: auth || { type: 'no-auth' },
      parameters: parameters || [],
      requestBody: requestBody || '',
      customHeaders: customHeaders || []
    });

    await tool.save();

    res.status(201).json({ success: true, tool });
  } catch (error) {
    console.error("Error creating Custom REST API tool:", error);
    res.status(500).json({ success: false, error: "Failed to create tool" });
  }
});

// Update an existing Custom REST API tool
router.put("/:toolId", async (req, res) => {
  try {
    const {
      name,
      description,
      httpMethod,
      endpointUrl,
      timeout,
      agentMessage,
      auth,
      parameters,
      requestBody,
      customHeaders
    } = req.body;

    const tool = await CustomRESTTool.findOne({
      toolId: req.params.toolId,
      user: req.user._id,
      isActive: true
    });

    if (!tool) {
      return res.status(404).json({ success: false, error: "Tool not found" });
    }

    if (name !== undefined) tool.name = name;
    if (description !== undefined) tool.description = description;
    if (httpMethod !== undefined) tool.httpMethod = httpMethod;
    if (endpointUrl !== undefined) tool.endpointUrl = endpointUrl;
    if (timeout !== undefined) tool.timeout = timeout;
    if (agentMessage !== undefined) tool.agentMessage = agentMessage;
    if (auth !== undefined) tool.auth = auth;
    if (parameters !== undefined) tool.parameters = parameters;
    if (requestBody !== undefined) tool.requestBody = requestBody;
    if (customHeaders !== undefined) tool.customHeaders = customHeaders;

    await tool.save();

    res.json({ success: true, tool });
  } catch (error) {
    console.error("Error updating Custom REST API tool:", error);
    res.status(500).json({ success: false, error: "Failed to update tool" });
  }
});

// Delete (deactivate) a Custom REST API tool
router.delete("/:toolId", async (req, res) => {
  try {
    const tool = await CustomRESTTool.findOne({
      toolId: req.params.toolId,
      user: req.user._id,
      isActive: true
    });

    if (!tool) {
      return res.status(404).json({ success: false, error: "Tool not found" });
    }

    tool.isActive = false;
    await tool.save();

    res.json({ success: true, message: "Tool deleted successfully" });
  } catch (error) {
    console.error("Error deleting Custom REST API tool:", error);
    res.status(500).json({ success: false, error: "Failed to delete tool" });
  }
});

// Test a Custom REST API tool (execute a test call)
router.post("/:toolId/test", async (req, res) => {
  try {
    const tool = await CustomRESTTool.findOne({
      toolId: req.params.toolId,
      user: req.user._id,
      isActive: true
    }).select('+auth.username +auth.password +auth.apiKey');

    if (!tool) {
      return res.status(404).json({ success: false, error: "Tool not found" });
    }

    const RESTTool = require("../tools/RESTTool");
    const restTool = new RESTTool(tool.toObject());

    const testParams = req.body.params || {};
    const result = await restTool.execute(testParams);

    await tool.updateUsageStats(result.success, result.success ? null : result.error);

    res.json({ success: true, result });
  } catch (error) {
    console.error("Error testing Custom REST API tool:", error);
    res.status(500).json({ success: false, error: "Failed to test tool" });
  }
});

module.exports = router;
