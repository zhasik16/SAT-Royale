// Question types
export type QuestionType = 'math' | 'verbal' | 'reading';
export type QuestionFormat = 'text' | 'image' | 'two_text' | 'graph';

export interface Question {
  id: string;
  type: QuestionType;
  format: QuestionFormat;
  category: string;
  subcategory?: string;
  difficulty: number;
  content: string;
  image_url?: string;
  second_content?: string;
  second_image_url?: string;
  options: string[];
  correct_answer: number;
  explanation: string;
  tags: string[];
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface QuestionStats {
  total: number;
  active: number;
  inactive: number;
  byType: Record<QuestionType, number>;
  byCategory: Record<string, number>;
  byDifficulty: Record<number, number>;
}

export interface PaginatedResponse {
  questions: Question[];
  total: number;
  page: number;
  totalPages: number;
  limit: number;
}

export class QuestionService {
  private static baseUrl = '/api/questions';

  // Get all questions with pagination and filters
  static async getAllQuestions(
    page: number = 1,
    limit: number = 20,
    filters?: {
      type?: string;
      category?: string;
      difficulty?: number;
      is_active?: boolean;
      search?: string;
    }
  ): Promise<ApiResponse<PaginatedResponse>> {
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        ...(filters?.type && { type: filters.type }),
        ...(filters?.category && { category: filters.category }),
        ...(filters?.difficulty && { difficulty: filters.difficulty.toString() }),
        ...(filters?.is_active !== undefined && { is_active: filters.is_active.toString() }),
        ...(filters?.search && { search: filters.search }),
      });

      const response = await fetch(`${this.baseUrl}?${params.toString()}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return { success: true, data };
    } catch (error: any) {
      console.error('Error fetching questions:', error);
      return {
        success: false,
        error: error.message || 'Failed to fetch questions',
      };
    }
  }

  // Get question by ID
  static async getQuestionById(id: string): Promise<ApiResponse<Question>> {
    try {
      const response = await fetch(`${this.baseUrl}/${id}`);
      
      if (!response.ok) {
        if (response.status === 404) {
          return { success: false, error: 'Question not found' };
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return { success: true, data };
    } catch (error: any) {
      console.error(`Error fetching question ${id}:`, error);
      return {
        success: false,
        error: error.message || 'Failed to fetch question',
      };
    }
  }

  // Create new question
  static async createQuestion(questionData: Omit<Question, 'id' | 'created_at' | 'updated_at'>): Promise<ApiResponse<Question>> {
    try {
      // Ensure required fields have defaults
      const questionToCreate = {
        ...questionData,
        subcategory: questionData.subcategory || '',
        image_url: questionData.image_url || '',
        second_content: questionData.second_content || '',
        second_image_url: questionData.second_image_url || '',
        tags: questionData.tags || [],
      };

      const response = await fetch(this.baseUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(questionToCreate),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return { success: true, data };
    } catch (error: any) {
      console.error('Error creating question:', error);
      return {
        success: false,
        error: error.message || 'Failed to create question',
      };
    }
  }

  // Update question
  static async updateQuestion(id: string, questionData: Partial<Question>): Promise<ApiResponse<Question>> {
    try {
      const response = await fetch(`${this.baseUrl}/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(questionData),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return { success: true, data };
    } catch (error: any) {
      console.error(`Error updating question ${id}:`, error);
      return {
        success: false,
        error: error.message || 'Failed to update question',
      };
    }
  }

  // Soft delete (deactivate) question
  static async deleteQuestion(id: string): Promise<ApiResponse> {
    try {
      const response = await fetch(`${this.baseUrl}/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return { success: true, data };
    } catch (error: any) {
      console.error(`Error deleting question ${id}:`, error);
      return {
        success: false,
        error: error.message || 'Failed to delete question',
      };
    }
  }

  // Restore question
  static async restoreQuestion(id: string): Promise<ApiResponse<Question>> {
    try {
      const response = await fetch(`${this.baseUrl}/${id}/restore`, {
        method: 'POST',
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return { success: true, data };
    } catch (error: any) {
      console.error(`Error restoring question ${id}:`, error);
      return {
        success: false,
        error: error.message || 'Failed to restore question',
      };
    }
  }

  // Hard delete question
  static async hardDeleteQuestion(id: string): Promise<ApiResponse> {
    try {
      const response = await fetch(`${this.baseUrl}/${id}/hard`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return { success: true, data };
    } catch (error: any) {
      console.error(`Error hard deleting question ${id}:`, error);
      return {
        success: false,
        error: error.message || 'Failed to delete question',
      };
    }
  }

  // Get question statistics
  static async getQuestionStats(): Promise<ApiResponse<QuestionStats>> {
    try {
      const response = await fetch(`${this.baseUrl}/stats`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return { success: true, data };
    } catch (error: any) {
      console.error('Error fetching stats:', error);
      return {
        success: false,
        error: error.message || 'Failed to fetch statistics',
      };
    }
  }

  // Get all categories
  static async getCategories(): Promise<ApiResponse<string[]>> {
    try {
      const response = await fetch(`${this.baseUrl}/categories`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return { success: true, data };
    } catch (error: any) {
      console.error('Error fetching categories:', error);
      return {
        success: false,
        error: error.message || 'Failed to fetch categories',
      };
    }
  }

  // Upload image
  static async uploadImage(file: File): Promise<ApiResponse<{ url: string }>> {
    try {
      const formData = new FormData();
      formData.append('image', file);

      const response = await fetch(`${this.baseUrl}/upload`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return { success: true, data };
    } catch (error: any) {
      console.error('Error uploading image:', error);
      return {
        success: false,
        error: error.message || 'Failed to upload image',
      };
    }
  }
}