"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import {
  QuestionService,
  type QuestionType,
  type QuestionFormat,
} from "@/lib/services/questionService";
import {
  Save,
  X,
  Upload,
  Image as ImageIcon,
  HelpCircle,
  AlertCircle,
  Plus,
  Minus,
  Loader2,
  ArrowLeft,
} from "lucide-react";
import Link from "next/link";

export default function EditQuestionPage() {
  const router = useRouter();
  const params = useParams();
  const questionId = params.id as string;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingSecondImage, setUploadingSecondImage] = useState(false);

  const [question, setQuestion] = useState({
    id: "",
    type: "math" as QuestionType,
    format: "text" as QuestionFormat,
    category: "",
    subcategory: "",
    difficulty: 1,
    content: "",
    image_url: "",
    second_content: "",
    second_image_url: "",
    options: ["", "", "", ""],
    correct_answer: 0,
    explanation: "",
    tags: [] as string[],
    is_active: true,
    created_at: new Date(),
    updated_at: new Date(),
  });

  const [tagInput, setTagInput] = useState("");
  const isNew = questionId === "new";

  // Load question data for editing
  useEffect(() => {
    const loadQuestion = async () => {
      if (isNew) {
        setLoading(false);
        return;
      }

      try {
        const result = await QuestionService.getQuestionById(questionId);
        if (result.success && result.data) {
          const loadedQuestion = result.data;
          setQuestion({
            id: loadedQuestion.id,
            type: loadedQuestion.type,
            format: loadedQuestion.format,
            category: loadedQuestion.category,
            subcategory: loadedQuestion.subcategory || "",
            difficulty: loadedQuestion.difficulty,
            content: loadedQuestion.content,
            image_url: loadedQuestion.image_url || "",
            second_content: loadedQuestion.second_content || "",
            second_image_url: loadedQuestion.second_image_url || "",
            options: loadedQuestion.options,
            correct_answer: loadedQuestion.correct_answer,
            explanation: loadedQuestion.explanation,
            tags: loadedQuestion.tags || [],
            is_active: loadedQuestion.is_active,
            created_at: new Date(loadedQuestion.created_at),
            updated_at: new Date(loadedQuestion.updated_at),
          });
        } else {
          setError(result.error || "Question not found");
        }
      } catch (error) {
        setError("Failed to load question");
      } finally {
        setLoading(false);
      }
    };

    loadQuestion();
  }, [questionId, isNew]);

  const handleChange = (field: keyof typeof question, value: any) => {
    setQuestion((prev) => ({ ...prev, [field]: value }));
  };

  const handleOptionChange = (index: number, value: string) => {
    const newOptions = [...question.options];
    newOptions[index] = value;
    handleChange("options", newOptions);
  };

  const handleImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    field: "image_url" | "second_image_url",
    isSecond: boolean = false
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please upload an image file (JPEG, PNG, GIF)");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be less than 5MB");
      return;
    }

    try {
      if (isSecond) {
        setUploadingSecondImage(true);
      } else {
        setUploadingImage(true);
      }

      const result = await QuestionService.uploadImage(file);
      if (result.success && result.data) {
        handleChange(field, result.data.url);
        setSuccess("Image uploaded successfully");
      } else {
        setError(result.error || "Failed to upload image");
      }
    } catch (error) {
      setError("Upload failed");
    } finally {
      if (isSecond) {
        setUploadingSecondImage(false);
      } else {
        setUploadingImage(false);
      }
      e.target.value = "";
    }
  };

  const addTag = () => {
    if (tagInput.trim() && !question.tags.includes(tagInput.trim())) {
      handleChange("tags", [...question.tags, tagInput.trim()]);
      setTagInput("");
    }
  };

  const removeTag = (tagToRemove: string) => {
    handleChange(
      "tags",
      question.tags.filter((tag: string) => tag !== tagToRemove)
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      // Validate required fields
      if (!question.content.trim()) {
        throw new Error("Question content is required");
      }
      if (question.options.some((opt: string) => !opt.trim())) {
        throw new Error("All options must be filled");
      }
      if (!question.explanation.trim()) {
        throw new Error("Explanation is required");
      }
      if (!question.category.trim()) {
        throw new Error("Category is required");
      }
      if (question.format === "two_text" && !question.second_content?.trim()) {
        throw new Error("Second content is required for two-text format");
      }

      let result;
      if (isNew) {
        // Create new question
        const { id, created_at, updated_at, ...questionData } = question;
        result = await QuestionService.createQuestion(questionData);
      } else {
        // Update existing question
        result = await QuestionService.updateQuestion(questionId, question);
      }

      if (result.success) {
        setSuccess(
          isNew
            ? "Question created successfully!"
            : "Question updated successfully!"
        );

        // Redirect after success for new questions
        if (isNew) {
          setTimeout(() => {
            router.push("/admin/questions");
          }, 1500);
        }
      } else {
        setError(
          result.error || `Failed to ${isNew ? "create" : "update"} question`
        );
      }
    } catch (error: any) {
      setError(error.message || "An error occurred");
    } finally {
      setSaving(false);
    }
  };

  const formatOptions = [
    { value: "text", label: "Text Only" },
    { value: "image", label: "Image Required" },
    { value: "two_text", label: "Two Texts" },
    { value: "graph", label: "Graph/Chart" },
  ];

  const typeOptions = [
    { value: "math", label: "Math" },
    { value: "verbal", label: "Verbal" },
    { value: "reading", label: "Reading" },
  ];

  if (loading && !isNew) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!isNew && !question.id) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="text-center py-12">
          <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-800">
            Question Not Found
          </h2>
          <p className="text-gray-600 mt-2">
            The question you're trying to edit doesn't exist.
          </p>
          <Link
            href="/admin/questions"
            className="mt-4 inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            <ArrowLeft size={20} className="mr-2" />
            Back to Questions
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              {isNew ? "Create New Question" : "Edit Question"}
            </h1>
            <p className="text-gray-600 mt-2">
              {isNew
                ? "Add a new SAT question to the battle database"
                : `Editing: ${question.content.substring(0, 50)}${question.content.length > 50 ? "..." : ""}`}
            </p>
          </div>
          <Link
            href="/admin/questions"
            className="flex items-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            <X size={20} className="mr-2" />
            Cancel
          </Link>
        </div>
      </div>

      {/* Success/Error Messages */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start">
          <AlertCircle className="h-5 w-5 text-red-500 mr-2 mt-0.5" />
          <span className="text-red-700">{error}</span>
        </div>
      )}

      {success && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-start">
          <AlertCircle className="h-5 w-5 text-green-500 mr-2 mt-0.5" />
          <span className="text-green-700">{success}</span>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            Basic Information
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Question Type *
              </label>
              <select
                value={question.type}
                onChange={(e) =>
                  handleChange("type", e.target.value as QuestionType)
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                required
              >
                {typeOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Format */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Format *
              </label>
              <select
                value={question.format}
                onChange={(e) =>
                  handleChange("format", e.target.value as QuestionFormat)
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                required
              >
                {formatOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Category */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Category *
              </label>
              <input
                type="text"
                value={question.category}
                onChange={(e) => handleChange("category", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="e.g., Algebra, Geometry, Vocabulary"
                required
              />
            </div>

            {/* Subcategory */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Subcategory (Optional)
              </label>
              <input
                type="text"
                value={question.subcategory}
                onChange={(e) => handleChange("subcategory", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="e.g., Linear Equations, Triangles, Synonyms"
              />
            </div>

            {/* Difficulty */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Difficulty (1-5) *
              </label>
              <div className="flex items-center space-x-4">
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={question.difficulty}
                  onChange={(e) =>
                    handleChange("difficulty", parseInt(e.target.value))
                  }
                  className="flex-1"
                />
                <div className="flex items-center">
                  {[1, 2, 3, 4, 5].map((num) => (
                    <span
                      key={num}
                      className={`w-8 h-8 flex items-center justify-center rounded-full mx-1 ${
                        question.difficulty === num
                          ? "bg-blue-600 text-white"
                          : "bg-gray-200 text-gray-700"
                      }`}
                      onClick={() => handleChange("difficulty", num)}
                    >
                      {num}
                    </span>
                  ))}
                </div>
              </div>
              <div className="text-xs text-gray-500 mt-1 flex justify-between">
                <span>1 (Easiest)</span>
                <span>5 (Hardest)</span>
              </div>
            </div>

            {/* Status */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Status
              </label>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="is_active"
                  checked={question.is_active}
                  onChange={(e) => handleChange("is_active", e.target.checked)}
                  className="h-4 w-4 text-blue-600 rounded"
                />
                <label htmlFor="is_active" className="ml-2 text-gray-700">
                  Active (available for battles)
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Question Content */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            Question Content
          </h2>

          {/* Main Content */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Question Text *
            </label>
            <textarea
              value={question.content}
              onChange={(e) => handleChange("content", e.target.value)}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="Enter the question text..."
              required
            />
          </div>

          {/* Image Upload for image/graph formats */}
          {(question.format === "image" || question.format === "graph") && (
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {question.format === "graph"
                  ? "Graph/Chart Image *"
                  : "Question Image *"}
              </label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                {question.image_url ? (
                  <div>
                    <img
                      src={question.image_url}
                      alt="Question"
                      className="max-h-64 mx-auto mb-4 rounded-lg"
                    />
                    <div className="flex items-center justify-center space-x-4">
                      <button
                        type="button"
                        onClick={() => handleChange("image_url", "")}
                        className="text-red-600 hover:text-red-800"
                      >
                        Remove Image
                      </button>
                      <span className="text-gray-400">|</span>
                      <label className="cursor-pointer text-blue-600 hover:text-blue-800">
                        Replace Image
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleImageUpload(e, "image_url")}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>
                ) : (
                  <div>
                    <ImageIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <label className="cursor-pointer">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleImageUpload(e, "image_url")}
                        className="hidden"
                      />
                      <div className="flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                        <Upload size={18} className="mr-2" />
                        {uploadingImage ? "Uploading..." : "Upload Image"}
                      </div>
                    </label>
                    <p className="text-sm text-gray-500 mt-2">
                      PNG, JPG, GIF up to 5MB
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Second Content for Two Texts */}
          {question.format === "two_text" && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Second Text *
                </label>
                <textarea
                  value={question.second_content}
                  onChange={(e) =>
                    handleChange("second_content", e.target.value)
                  }
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter the second text for comparison..."
                  required
                />
              </div>

              {/* Optional Second Image */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Second Image (Optional)
                </label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                  {question.second_image_url ? (
                    <div>
                      <img
                        src={question.second_image_url}
                        alt="Second Text"
                        className="max-h-64 mx-auto mb-4 rounded-lg"
                      />
                      <div className="flex items-center justify-center space-x-4">
                        <button
                          type="button"
                          onClick={() => handleChange("second_image_url", "")}
                          className="text-red-600 hover:text-red-800"
                        >
                          Remove Image
                        </button>
                        <span className="text-gray-400">|</span>
                        <label className="cursor-pointer text-blue-600 hover:text-blue-800">
                          Replace Image
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) =>
                              handleImageUpload(e, "second_image_url", true)
                            }
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <ImageIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <label className="cursor-pointer">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) =>
                            handleImageUpload(e, "second_image_url", true)
                          }
                          className="hidden"
                        />
                        <div className="flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                          <Upload size={18} className="mr-2" />
                          {uploadingSecondImage
                            ? "Uploading..."
                            : "Upload Image"}
                        </div>
                      </label>
                      <p className="text-sm text-gray-500 mt-2">
                        Optional: PNG, JPG, GIF up to 5MB
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Options */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            Answer Options
          </h2>
          <p className="text-sm text-gray-600 mb-4">
            Enter exactly 4 answer choices. Mark the correct answer below.
          </p>

          <div className="space-y-4">
            {question.options.map((option, index) => (
              <div key={index} className="flex items-start space-x-4">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Option {String.fromCharCode(65 + index)} *
                  </label>
                  <input
                    type="text"
                    value={option}
                    onChange={(e) => handleOptionChange(index, e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder={`Enter option ${String.fromCharCode(65 + index)}...`}
                    required
                  />
                </div>
                <div className="pt-6">
                  <input
                    type="radio"
                    name="correct_answer"
                    checked={question.correct_answer === index}
                    onChange={() => handleChange("correct_answer", index)}
                    className="h-4 w-4 text-blue-600"
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <div className="flex items-start">
              <HelpCircle className="h-5 w-5 text-blue-500 mr-2 mt-0.5" />
              <div className="text-sm text-blue-700">
                <span className="font-medium">
                  Selected Option{" "}
                  {String.fromCharCode(65 + question.correct_answer)}
                </span>{" "}
                is marked as the correct answer.
              </div>
            </div>
          </div>
        </div>

        {/* Explanation */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            Explanation & Tags
          </h2>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Detailed Explanation *
            </label>
            <textarea
              value={question.explanation}
              onChange={(e) => handleChange("explanation", e.target.value)}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="Explain why the correct answer is right and why the others are wrong..."
              required
            />
          </div>

          {/* Tags */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tags (Optional)
            </label>
            <div className="flex items-center space-x-2 mb-2">
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyPress={(e) =>
                  e.key === "Enter" && (e.preventDefault(), addTag())
                }
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg"
                placeholder="Enter a tag and press Enter or click Add"
              />
              <button
                type="button"
                onClick={addTag}
                className="px-3 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
              >
                <Plus size={16} />
              </button>
            </div>

            {question.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {question.tags.map((tag, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800"
                  >
                    {tag}
                    <button
                      type="button"
                      onClick={() => removeTag(tag)}
                      className="ml-2 text-blue-600 hover:text-blue-800"
                    >
                      <Minus size={12} />
                    </button>
                  </span>
                ))}
              </div>
            )}
            <p className="text-xs text-gray-500 mt-1">
              Tags help with filtering and organizing questions (e.g., algebra,
              geometry, word-problem)
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end space-x-4">
          <Link
            href="/admin/questions"
            className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="flex items-center px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {saving ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                {isNew ? "Creating..." : "Updating..."}
              </>
            ) : (
              <>
                <Save size={18} className="mr-2" />
                {isNew ? "Create Question" : "Update Question"}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
