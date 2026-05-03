import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trash2 } from "lucide-react";

const CustomRESTAPIModal = ({ isOpen, onClose, onSave, toolData = null }) => {
  const [activeTab, setActiveTab] = useState("settings");
  const [formData, setFormData] = useState({
    name: toolData?.name || "",
    description: toolData?.description || "",
    httpMethod: toolData?.httpMethod || "GET",
    timeout: toolData?.timeout || 30000,
    endpointUrl: toolData?.endpointUrl || "",
    agentMessage: toolData?.agentMessage || "",
    auth: toolData?.auth || { type: "no-auth" },
    parameters: toolData?.parameters || [],
    requestBody: toolData?.requestBody || "",
    customHeaders: toolData?.customHeaders || []
  });

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleAuthChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      auth: { ...prev.auth, [field]: value }
    }));
  };

  const addParameter = () => {
    setFormData(prev => ({
      ...prev,
      parameters: [...prev.parameters, { name: "", type: "String", description: "", required: false }]
    }));
  };

  const updateParameter = (index, field, value) => {
    setFormData(prev => ({
      ...prev,
      parameters: prev.parameters.map((param, i) =>
        i === index ? { ...param, [field]: value } : param
      )
    }));
  };

  const removeParameter = (index) => {
    setFormData(prev => ({
      ...prev,
      parameters: prev.parameters.filter((_, i) => i !== index)
    }));
  };

  const addHeader = () => {
    setFormData(prev => ({
      ...prev,
      customHeaders: [...prev.customHeaders, { key: "", value: "" }]
    }));
  };

  const updateHeader = (index, field, value) => {
    setFormData(prev => ({
      ...prev,
      customHeaders: prev.customHeaders.map((header, i) =>
        i === index ? { ...header, [field]: value } : header
      )
    }));
  };

  const removeHeader = (index) => {
    setFormData(prev => ({
      ...prev,
      customHeaders: prev.customHeaders.filter((_, i) => i !== index)
    }));
  };

  const handleSave = () => {
    if (!formData.name.trim() || !formData.endpointUrl.trim()) {
      alert("Please fill in Tool Name and Endpoint URL");
      return;
    }

    onSave({
      name: formData.name,
      description: formData.description,
      httpMethod: formData.httpMethod,
      timeout: parseInt(formData.timeout) || 30000,
      endpointUrl: formData.endpointUrl,
      agentMessage: formData.agentMessage,
      auth: formData.auth,
      parameters: formData.parameters.filter(p => p.name.trim()),
      requestBody: formData.requestBody,
      customHeaders: formData.customHeaders.filter(h => h.key.trim())
    });
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{toolData ? "Edit" : "Configure"} Custom REST API</DialogTitle>
          <DialogDescription>
            Configure a custom REST API tool for your agent to call external services.
          </DialogDescription>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="settings">Settings</TabsTrigger>
            <TabsTrigger value="authentication">Authentication</TabsTrigger>
            <TabsTrigger value="parameters">Parameters & Request</TabsTrigger>
          </TabsList>

          <TabsContent value="settings" className="space-y-4 mt-4">
            <div className="grid gap-2">
              <Label htmlFor="toolName">Tool Name *</Label>
              <Input
                id="toolName"
                placeholder="e.g., Get Weather Data"
                value={formData.name}
                onChange={(e) => handleInputChange("name", e.target.value)}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Describe what this API does..."
                value={formData.description}
                onChange={(e) => handleInputChange("description", e.target.value)}
                rows={2}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="httpMethod">HTTP Method</Label>
                <Select
                  value={formData.httpMethod}
                  onValueChange={(value) => handleInputChange("httpMethod", value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="GET">GET</SelectItem>
                    <SelectItem value="POST">POST</SelectItem>
                    <SelectItem value="PUT">PUT</SelectItem>
                    <SelectItem value="PATCH">PATCH</SelectItem>
                    <SelectItem value="DELETE">DELETE</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="timeout">Timeout (ms)</Label>
                <Input
                  id="timeout"
                  type="number"
                  value={formData.timeout}
                  onChange={(e) => handleInputChange("timeout", e.target.value)}
                />
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="endpointUrl">Endpoint URL *</Label>
              <Input
                id="endpointUrl"
                placeholder="https://api.example.com/v1/resource"
                value={formData.endpointUrl}
                onChange={(e) => handleInputChange("endpointUrl", e.target.value)}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="agentMessage">Agent Message</Label>
              <Textarea
                id="agentMessage"
                placeholder="Message to speak before making the API call..."
                value={formData.agentMessage}
                onChange={(e) => handleInputChange("agentMessage", e.target.value)}
                rows={2}
              />
            </div>
          </TabsContent>

          <TabsContent value="authentication" className="space-y-4 mt-4">
            <div className="grid gap-2">
              <Label htmlFor="authType">Authentication Type</Label>
              <Select
                value={formData.auth.type}
                onValueChange={(value) => handleAuthChange("type", value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="no-auth">No Auth</SelectItem>
                  <SelectItem value="basic-auth">Basic Auth</SelectItem>
                  <SelectItem value="api-key">API Key</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {formData.auth.type === "basic-auth" && (
              <>
                <div className="grid gap-2">
                  <Label htmlFor="username">Username</Label>
                  <Input
                    id="username"
                    type="text"
                    value={formData.auth.username || ""}
                    onChange={(e) => handleAuthChange("username", e.target.value)}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    value={formData.auth.password || ""}
                    onChange={(e) => handleAuthChange("password", e.target.value)}
                  />
                </div>
              </>
            )}

            {formData.auth.type === "api-key" && (
              <>
                <div className="grid gap-2">
                  <Label htmlFor="apiKey">API Key</Label>
                  <Input
                    id="apiKey"
                    type="password"
                    value={formData.auth.apiKey || ""}
                    onChange={(e) => handleAuthChange("apiKey", e.target.value)}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="headerName">Header Name</Label>
                  <Input
                    id="headerName"
                    placeholder="Authorization"
                    value={formData.auth.headerName || "Authorization"}
                    onChange={(e) => handleAuthChange("headerName", e.target.value)}
                  />
                </div>
                <div className="flex items-center space-x-2">
                  <Switch
                    id="useBearer"
                    checked={formData.auth.useBearerToken !== false}
                    onCheckedChange={(checked) => handleAuthChange("useBearerToken", checked)}
                  />
                  <Label htmlFor="useBearer">Use Bearer Token</Label>
                </div>
              </>
            )}
          </TabsContent>

          <TabsContent value="parameters" className="space-y-4 mt-4">
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <Label>Query Parameters</Label>
                <Button variant="outline" size="sm" onClick={addParameter}>
                  <Plus className="h-4 w-4 mr-1" /> Add Parameter
                </Button>
              </div>

              {formData.parameters.map((param, index) => (
                <div key={index} className="grid grid-cols-12 gap-2 items-start p-2 border rounded">
                  <Input
                    className="col-span-3"
                    placeholder="Name"
                    value={param.name}
                    onChange={(e) => updateParameter(index, "name", e.target.value)}
                  />
                  <Select
                    value={param.type}
                    onValueChange={(value) => updateParameter(index, "type", value)}
                  >
                    <SelectTrigger className="col-span-2">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="String">String</SelectItem>
                      <SelectItem value="Number">Number</SelectItem>
                      <SelectItem value="Boolean">Boolean</SelectItem>
                    </SelectContent>
                  </Select>
                  <Input
                    className="col-span-4"
                    placeholder="Description"
                    value={param.description}
                    onChange={(e) => updateParameter(index, "description", e.target.value)}
                  />
                  <div className="col-span-2 flex items-center space-x-1">
                    <Switch
                      checked={param.required}
                      onCheckedChange={(checked) => updateParameter(index, "required", checked)}
                    />
                    <Label className="text-xs">Req</Label>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="col-span-1"
                    onClick={() => removeParameter(index)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>

            <div className="grid gap-2">
              <Label htmlFor="requestBody">Request Body JSON Schema</Label>
              <Textarea
                id="requestBody"
                placeholder='Enter JSON schema for request body, e.g., {"type": "object", "properties": {...}}'
                value={formData.requestBody}
                onChange={(e) => handleInputChange("requestBody", e.target.value)}
                rows={4}
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <Label>Custom Headers</Label>
                <Button variant="outline" size="sm" onClick={addHeader}>
                  <Plus className="h-4 w-4 mr-1" /> Add Header
                </Button>
              </div>

              {formData.customHeaders.map((header, index) => (
                <div key={index} className="grid grid-cols-12 gap-2 items-center">
                  <Input
                    className="col-span-5"
                    placeholder="Header Name"
                    value={header.key}
                    onChange={(e) => updateHeader(index, "key", e.target.value)}
                  />
                  <Input
                    className="col-span-6"
                    placeholder="Value"
                    value={header.value}
                    onChange={(e) => updateHeader(index, "value", e.target.value)}
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    className="col-span-1"
                    onClick={() => removeHeader(index)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>

        <div className="flex justify-end gap-2 mt-4">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave}>Save Tool</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CustomRESTAPIModal;
