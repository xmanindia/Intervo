const axios = require('axios');
const { HttpsProxyAgent } = require('https-proxy-agent');

class RESTTool {
  constructor(config) {
    this.name = config.name;
    this.toolId = config.toolId;
    this.description = config.description || '';
    this.httpMethod = config.httpMethod || 'GET';
    this.endpointUrl = config.endpointUrl;
    this.timeout = config.timeout || 30000;
    this.agentMessage = config.agentMessage || '';
    this.auth = config.auth || { type: 'no-auth' };
    this.parameters = config.parameters || [];
    this.requestBody = config.requestBody || '';
    this.customHeaders = config.customHeaders || [];
  }

  getAuthHeaders() {
    const headers = {};
    switch (this.auth.type) {
      case 'basic-auth':
        if (this.auth.username && this.auth.password) {
          const encoded = Buffer.from(`${this.auth.username}:${this.auth.password}`).toString('base64');
          headers['Authorization'] = `Basic ${encoded}`;
        }
        break;
      case 'api-key':
        if (this.auth.apiKey) {
          if (this.auth.useBearerToken) {
            headers[this.auth.headerName || 'Authorization'] = `Bearer ${this.auth.apiKey}`;
          } else {
            headers[this.auth.headerName || 'X-API-Key'] = this.auth.apiKey;
          }
        }
        break;
      case 'no-auth':
      default:
        break;
    }
    return headers;
  }

  buildQueryString(params) {
    if (!params || Object.keys(params).length === 0) return '';
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      query.append(key, String(value));
    }
    return `?${query.toString()}`;
  }

  getParameterSchema() {
    return this.parameters.map(param => ({
      name: param.name,
      type: param.type === 'Number' ? 'number' : param.type === 'Boolean' ? 'boolean' : 'string',
      description: param.description || `The ${param.name} parameter`,
      required: param.required || false
    }));
  }

  getOpenAIFunctionSchema() {
    const properties = {};
    const required = [];

    this.parameters.forEach(param => {
      const property = {
        type: param.type === 'Number' ? 'number' : param.type === 'Boolean' ? 'boolean' : 'string',
        description: param.description || `The ${param.name} parameter`
      };
      properties[param.name] = property;
      if (param.required) {
        required.push(param.name);
      }
    });

    if (this.requestBody) {
      try {
        const bodySchema = JSON.parse(this.requestBody);
        properties['requestBody'] = {
          type: 'object',
          description: 'The request body for the API call',
          ...bodySchema
        };
      } catch (e) {
        properties['requestBody'] = {
          type: 'object',
          description: 'The request body for the API call'
        };
      }
    }

    return {
      name: this.name.replace(/\s+/g, '_').toLowerCase(),
      description: this.description || `Call ${this.name} API`,
      parameters: {
        type: 'object',
        properties,
        required: required.length > 0 ? required : undefined
      }
    };
  }

  async execute(llmParams = {}) {
    try {
      const url = new URL(this.endpointUrl);
      const queryParams = {};
      const bodyParams = {};

      for (const param of this.parameters) {
        if (llmParams[param.name] !== undefined) {
          if (this.httpMethod === 'GET' || this.httpMethod === 'DELETE') {
            queryParams[param.name] = llmParams[param.name];
          } else {
            bodyParams[param.name] = llmParams[param.name];
          }
        }
      }

      if (Object.keys(queryParams).length > 0) {
        for (const [key, value] of Object.entries(queryParams)) {
          url.searchParams.append(key, String(value));
        }
      }

      const headers = {
        'Content-Type': 'application/json',
        ...this.getAuthHeaders()
      };

      for (const header of this.customHeaders) {
        headers[header.key] = header.value;
      }

      const requestConfig = {
        method: this.httpMethod,
        url: url.toString(),
        headers,
        timeout: this.timeout,
        validateStatus: () => true
      };

      if (this.httpMethod !== 'GET' && this.httpMethod !== 'DELETE') {
        let body = { ...bodyParams };
        if (llmParams.requestBody) {
          try {
            const parsedBody = typeof llmParams.requestBody === 'string' 
              ? JSON.parse(llmParams.requestBody) 
              : llmParams.requestBody;
            body = { ...body, ...parsedBody };
          } catch (e) {
            // If requestBody is not valid JSON, use bodyParams only
          }
        } else if (this.requestBody) {
          try {
            const schemaBody = JSON.parse(this.requestBody);
            body = { ...body, ...schemaBody };
          } catch (e) {
            // If schema is not valid JSON, use bodyParams only
          }
        }
        requestConfig.data = body;
      }

      const response = await axios(requestConfig);

      return {
        success: response.status >= 200 && response.status < 300,
        status: response.status,
        statusText: response.statusText,
        data: response.data,
        headers: response.headers,
        agentMessage: this.agentMessage
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        code: error.code,
        agentMessage: this.agentMessage
      };
    }
  }

  canHandle(intent, input) {
    const nameWords = this.name.toLowerCase().split(/\s+/);
    const descWords = this.description ? this.description.toLowerCase().split(/\s+/) : [];
    const inputLower = input.toLowerCase();
    const allWords = [...nameWords, ...descWords];
    return allWords.some(word => word.length > 3 && inputLower.includes(word));
  }
}

module.exports = RESTTool;
