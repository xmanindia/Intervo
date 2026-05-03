const mongoose = require("mongoose");
const { v4: uuidv4 } = require('uuid');

const parameterSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  type: {
    type: String,
    enum: ['String', 'Number', 'Boolean'],
    default: 'String'
  },
  description: {
    type: String,
    trim: true
  },
  required: {
    type: Boolean,
    default: false
  }
}, { _id: false });

const customHeaderSchema = new mongoose.Schema({
  key: {
    type: String,
    required: true,
    trim: true
  },
  value: {
    type: String,
    required: true
  }
}, { _id: false });

const authConfigSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['no-auth', 'basic-auth', 'api-key'],
    default: 'no-auth'
  },
  // Basic Auth
  username: {
    type: String,
    select: false
  },
  password: {
    type: String,
    select: false
  },
  // API Key
  apiKey: {
    type: String,
    select: false
  },
  headerName: {
    type: String,
    default: 'Authorization'
  },
  useBearerToken: {
    type: Boolean,
    default: true
  }
}, { _id: false });

const customRESTToolSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },

  // Associations
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  workspace: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Workspace',
    required: true,
    index: true
  },
  agent: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Agent',
    required: true,
    index: true
  },

  // REST API Configuration
  httpMethod: {
    type: String,
    enum: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    required: true,
    default: 'GET'
  },
  endpointUrl: {
    type: String,
    required: true,
    trim: true
  },
  timeout: {
    type: Number,
    default: 30000,
    min: 100,
    max: 300000
  },
  agentMessage: {
    type: String,
    trim: true
  },

  // Authentication
  auth: {
    type: authConfigSchema,
    default: () => ({})
  },

  // Parameters for query string
  parameters: [parameterSchema],

  // Request Body JSON Schema
  requestBody: {
    type: String,
    default: ''
  },

  // Custom Headers
  customHeaders: [customHeaderSchema],

  // Tool Status
  isActive: {
    type: Boolean,
    default: true,
    index: true
  },

  // Unique identifier for referencing in orchestrationFlow
  toolId: {
    type: String,
    unique: true,
    default: () => uuidv4(),
    index: true
  },

  // Usage tracking
  usageStats: {
    totalCalls: {
      type: Number,
      default: 0
    },
    lastUsed: Date,
    errorCount: {
      type: Number,
      default: 0
    },
    lastError: {
      message: String,
      timestamp: Date
    }
  },

  // Metadata
  createdAt: {
    type: Date,
    default: Date.now,
    index: true
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
});

// Compound indexes
customRESTToolSchema.index({ user: 1, workspace: 1 });
customRESTToolSchema.index({ agent: 1, isActive: 1 });
customRESTToolSchema.index({ toolId: 1, isActive: 1 });

// Update timestamp on save
customRESTToolSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Instance methods
customRESTToolSchema.methods.updateUsageStats = async function(success = true, error = null) {
  const updateData = {
    $inc: { 'usageStats.totalCalls': 1 },
    $set: { 'usageStats.lastUsed': new Date() }
  };

  if (!success && error) {
    updateData.$inc['usageStats.errorCount'] = 1;
    updateData.$set['usageStats.lastError'] = {
      message: error.message || error,
      timestamp: new Date()
    };
  }

  try {
    const result = await this.constructor.findByIdAndUpdate(
      this._id,
      updateData,
      { new: true, runValidators: false }
    );
    if (result) {
      this.usageStats = result.usageStats;
    }
    return result;
  } catch (atomicError) {
    console.warn(`Atomic update failed for custom REST tool ${this._id}, retrying...`);
    return this._retryUsageStatsUpdate(success, error, 3);
  }
};

customRESTToolSchema.methods._retryUsageStatsUpdate = async function(success, error, maxRetries) {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      await new Promise(resolve => setTimeout(resolve, Math.random() * 100 * attempt));
      const updateData = {
        $inc: { 'usageStats.totalCalls': 1 },
        $set: { 'usageStats.lastUsed': new Date() }
      };
      if (!success && error) {
        updateData.$inc['usageStats.errorCount'] = 1;
        updateData.$set['usageStats.lastError'] = {
          message: error.message || error,
          timestamp: new Date()
        };
      }
      const result = await this.constructor.findByIdAndUpdate(
        this._id,
        updateData,
        { new: true, runValidators: false }
      );
      if (result) {
        this.usageStats = result.usageStats;
        return result;
      }
    } catch (retryError) {
      if (attempt === maxRetries) {
        console.error(`Failed to update usage stats after ${maxRetries} attempts:`, retryError);
        return this;
      }
    }
  }
  return this;
};

// Static methods
customRESTToolSchema.statics.findByToolId = function(toolId) {
  return this.findOne({ toolId, isActive: true });
};

customRESTToolSchema.statics.findByAgent = function(agentId) {
  return this.find({ agent: agentId, isActive: true });
};

customRESTToolSchema.statics.findByUserAndWorkspace = function(userId, workspaceId) {
  return this.find({ user: userId, workspace: workspaceId, isActive: true });
};

const CustomRESTTool = mongoose.model("CustomRESTTool", customRESTToolSchema);

module.exports = CustomRESTTool;
