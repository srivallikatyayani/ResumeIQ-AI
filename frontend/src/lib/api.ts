const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  
  // Set default content type to json if not uploading form-data
  const headers = new Headers(options.headers || {});
  if (!(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  
  // Attach sandbox mock headers for seamless offline development authentication
  headers.set("Authorization", "Bearer sandbox_mock_token_123");

  const config = {
    ...options,
    headers,
  };

  try {
    const response = await fetch(url, config);
    
    if (!response.ok) {
      const errorText = await response.text();
      let errorJson;
      try {
        errorJson = JSON.parse(errorText);
      } catch {
        // Not JSON
      }
      throw new Error(errorJson?.detail || `HTTP Error ${response.status}: ${response.statusText}`);
    }
    
    // Return empty json as blank object if response is empty
    const text = await response.text();
    return text ? JSON.parse(text) : {} as T;
  } catch (error) {
    console.error(`API Request failed for endpoint ${endpoint}:`, error);
    throw error;
  }
}

export const api = {
  // --- Resumes ---
  async uploadResume(file: File): Promise<any> {
    const formData = new FormData();
    formData.append("file", file);
    
    return request<any>("/resume/upload", {
      method: "POST",
      body: formData,
    });
  },

  async getResumes(): Promise<any[]> {
    return request<any[]>("/resume");
  },

  async getResume(id: string): Promise<any> {
    return request<any>(`/resume/${id}`);
  },

  async deleteResume(id: string): Promise<any> {
    return request<any>(`/resume/${id}`, {
      method: "DELETE",
    });
  },

  // --- Mentor Chat ---
  async sendChatMessage(resumeId: string, content: string): Promise<any> {
    return request<any>("/chat", {
      method: "POST",
      body: JSON.stringify({ resume_id: resumeId, content }),
    });
  },

  async getChatHistory(resumeId: string): Promise<any[]> {
    return request<any[]>(`/chat/history/${resumeId}`);
  },

  // --- External Integrations ---
  async analyzeProfile(platform: string, username: string): Promise<any> {
    return request<any>("/integrations/analyze", {
      method: "POST",
      body: JSON.stringify({ platform, username }),
    });
  },

  async getAnalyses(): Promise<any[]> {
    return request<any[]>("/integrations");
  },

  // --- Admin Analytics ---
  async getAdminStats(): Promise<any> {
    return request<any>("/admin/dashboard");
  },
  
  // Expose base url for direct downloads
  baseUrl: API_BASE_URL
};
