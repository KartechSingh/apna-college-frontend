import { useState, useEffect } from "react";
import {
  CheckCircle,
  Circle,
  Play,
  BookOpen,
  ExternalLink,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
import { useNavigate } from "react-router";

const LearningDashboard = () => {
  const [topics, setTopics] = useState([]);
  const [userProgress, setUserProgress] = useState({ done: [], undone: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedTopic, setExpandedTopic] = useState(null);
  const [updating, setUpdating] = useState(new Set());
  const navigate = useNavigate();
  const fetchTopics = async () => {
    try {
      setLoading(true);
      setError(null);

      const API_URL =
        import.meta.env.VITE_API_URL || "http://localhost:5000/api";

      const response = await fetch(`${API_URL}/topic/topics`);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log(data, "topics");
      const groupedTopics = groupTopicsByName(data);
      setTopics(groupedTopics);
    } catch (err) {
      setError(err.message);
      console.error("Error fetching topics:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchUserProgress = async () => {
    try {
      const API_URL =
        import.meta.env.VITE_API_URL || "http://localhost:5000/api";
      const token = localStorage.getItem("token");

      if (!token) {
        console.error("No token found");
        return;
      }

      const response = await fetch(`${API_URL}/user/progress`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log(data, "gdjscudvfbh");
      setUserProgress(data);
    } catch (err) {
      console.error("Error fetching user progress:", err);
      setUserProgress({ done: [], undone: [] });
    }
  };
  const handleProgressRoute = () => navigate("/progress-report");

  const updateUserProgress = async (topicId, isDone) => {
    try {
      setUpdating((prev) => new Set(prev).add(topicId));

      const API_URL =
        import.meta.env.VITE_API_URL || "http://localhost:5000/api";
      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("No authentication token found");
      }

      const response = await fetch(`${API_URL}/progress/${token}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          topicId: topicId,
          status: isDone ? "done" : "undone",
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      setUserProgress((prev) => {
        const newProgress = { ...prev };

        if (isDone) {
          newProgress.done = [
            ...prev.done.filter((id) => id !== topicId),
            topicId,
          ];
          newProgress.undone = prev.undone.filter((id) => id !== topicId);
        } else {
          newProgress.undone = [
            ...prev.undone.filter((id) => id !== topicId),
            topicId,
          ];
          newProgress.done = prev.done.filter((id) => id !== topicId);
        }

        return newProgress;
      });
    } catch (err) {
      console.error("Error updating user progress:", err);
      setError("Failed to update progress");
    } finally {
      setUpdating((prev) => {
        const newSet = new Set(prev);
        newSet.delete(topicId);
        return newSet;
      });
    }
  };

  const groupTopicsByName = (data) => {
    const grouped = {};
    data.forEach((topic) => {
      if (!grouped[topic.topic]) {
        grouped[topic.topic] = {
          id: topic.topic.toLowerCase().replace(/\s+/g, "-"),
          name: topic.topic,
          subtopics: [],
        };
      }
      grouped[topic.topic].subtopics.push({
        id: topic.id,
        name: topic.subtopic,
        level: topic.level,

        leetcodeLink: "#",
        youtubeLink: "#",
        articleLink: "#",
      });
    });
    return Object.values(grouped);
  };

  const isSubtopicCompleted = (subtopicId) => {
    return userProgress.done.includes(subtopicId);
  };

  const isTopicCompleted = (subtopics) => {
    return subtopics.every((subtopic) =>
      userProgress.done.includes(subtopic.id)
    );
  };

  const calculateProgress = (subtopics) => {
    const completed = subtopics.filter((subtopic) =>
      userProgress.done.includes(subtopic.id)
    ).length;
    return Math.round((completed / subtopics.length) * 100);
  };

  const toggleSubtopicCompletion = async (subtopicId) => {
    const isCurrentlyDone = userProgress.done.includes(subtopicId);
    await updateUserProgress(subtopicId, !isCurrentlyDone);
  };

  const getLevelColor = (level) => {
    switch (level) {
      case "EASY":
        return "text-green-600 bg-green-100";
      case "MEDIUM":
        return "text-yellow-600 bg-yellow-100";
      case "HARD":
        return "text-red-600 bg-red-100";
      default:
        return "text-gray-600 bg-gray-100";
    }
  };

  const getStatusIcon = (subtopicId) => {
    const isCompleted = userProgress.done.includes(subtopicId);
    const isUpdating = updating.has(subtopicId);

    if (isUpdating) {
      return <RefreshCw className="w-5 h-5 animate-spin text-blue-600" />;
    }

    return isCompleted ? (
      <CheckCircle className="w-5 h-5 text-green-600" />
    ) : (
      <Circle className="w-5 h-5 text-gray-400 hover:text-gray-600" />
    );
  };

  const toggleExpanded = (topicId) => {
    setExpandedTopic(expandedTopic === topicId ? null : topicId);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    window.location.href = "/login";
  };

  useEffect(() => {
    fetchTopics();
    fetchUserProgress();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <RefreshCw className="w-6 h-6 animate-spin text-blue-600" />
          <span className="text-lg text-gray-600">Loading topics...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-800 mb-2">
            Error Loading Data
          </h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => {
              fetchTopics();
              fetchUserProgress();
            }}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-blue-600 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold">Learning Dashboard</h1>
            <div className="flex items-center space-x-6">
              <button className="px-4 py-2 bg-blue-500 rounded-lg hover:bg-blue-400 transition-colors">
                Profile
              </button>
              <button className="px-4 py-2 bg-blue-500 rounded-lg hover:bg-blue-400 transition-colors">
                Topics
              </button>
              <button
                className="px-4 py-2 bg-blue-500 rounded-lg hover:bg-blue-400 transition-colors"
                onClick={handleProgressRoute}
              >
                Progress
              </button>
              <button
                onClick={handleLogout}
                className="px-4 py-2 bg-red-500 rounded-lg hover:bg-red-400 transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Progress Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center">
              <CheckCircle className="w-8 h-8 text-green-600 mr-3" />
              <div>
                <p className="text-sm font-medium text-gray-600">Completed</p>
                <p className="text-2xl font-bold text-gray-900">
                  {userProgress.done.length}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center">
              <Circle className="w-8 h-8 text-yellow-600 mr-3" />
              <div>
                <p className="text-sm font-medium text-gray-600">Remaining</p>
                <p className="text-2xl font-bold text-gray-900">
                  {topics.reduce(
                    (acc, topic) => acc + topic.subtopics.length,
                    0
                  ) - userProgress.done.length}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center">
              <BookOpen className="w-8 h-8 text-blue-600 mr-3" />
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Total Topics
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  {topics.reduce(
                    (acc, topic) => acc + topic.subtopics.length,
                    0
                  )}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Topics Section */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-800">
              Learning Topics
            </h2>
            <div className="flex items-center space-x-4">
              <p className="text-gray-600">Track your learning progress!</p>
              <button
                onClick={() => {
                  fetchTopics();
                  fetchUserProgress();
                }}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Refresh</span>
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {topics.map((topic) => {
              const progress = calculateProgress(topic.subtopics);
              const isExpanded = expandedTopic === topic.id;
              const topicCompleted = isTopicCompleted(topic.subtopics);

              return (
                <div
                  key={topic.id}
                  className="bg-white rounded-xl shadow-sm border overflow-hidden hover:shadow-md transition-shadow"
                >
                  {/* Topic Header */}
                  <div
                    className="bg-gradient-to-r from-cyan-500 to-blue-600 p-4 cursor-pointer hover:from-cyan-600 hover:to-blue-700 transition-all"
                    onClick={() => toggleExpanded(topic.id)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <h3 className="text-xl font-semibold text-white">
                          {topic.name}
                        </h3>
                        <span
                          className={`text-white text-xs px-2 py-1 rounded-full ${
                            topicCompleted ? "bg-green-500" : "bg-red-500"
                          }`}
                        >
                          {topicCompleted ? "Complete" : "In Progress"}
                        </span>
                      </div>
                      <div className="flex items-center space-x-4">
                        <div className="text-white text-sm">
                          {
                            topic.subtopics.filter((st) =>
                              userProgress.done.includes(st.id)
                            ).length
                          }
                          /{topic.subtopics.length} completed
                        </div>
                        <div className="w-24 bg-white bg-opacity-20 rounded-full h-2">
                          <div
                            className="bg-white h-2 rounded-full transition-all duration-300"
                            style={{ width: `${progress}%` }}
                          ></div>
                        </div>
                        <span className="text-white font-medium">
                          {progress}%
                        </span>
                      </div>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="p-6">
                      <h4 className="text-lg font-semibold text-gray-800 mb-4">
                        Subtopics
                      </h4>
                      <div className="overflow-x-auto">
                        <table className="w-full">
                          <thead>
                            <tr className="bg-red-500 text-white">
                              <th className="px-4 py-3 text-left font-semibold">
                                Topic Name
                              </th>
                              <th className="px-4 py-3 text-left font-semibold">
                                LeetCode
                              </th>
                              <th className="px-4 py-3 text-left font-semibold">
                                YouTube
                              </th>
                              <th className="px-4 py-3 text-left font-semibold">
                                Article
                              </th>
                              <th className="px-4 py-3 text-left font-semibold">
                                Difficulty
                              </th>
                              <th className="px-4 py-3 text-left font-semibold">
                                Status
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {topic.subtopics.map((subtopic, index) => {
                              const isCompleted = isSubtopicCompleted(
                                subtopic.id
                              );
                              const isCurrentlyUpdating = updating.has(
                                subtopic.id
                              );

                              return (
                                <tr
                                  key={subtopic.id}
                                  className={`border-b hover:bg-gray-50 transition-colors ${
                                    index % 2 === 0 ? "bg-white" : "bg-gray-50"
                                  }`}
                                >
                                  <td className="px-4 py-4">
                                    <div className="flex items-center space-x-3">
                                      <button
                                        onClick={() =>
                                          toggleSubtopicCompletion(subtopic.id)
                                        }
                                        className="flex-shrink-0 hover:scale-110 transition-transform disabled:opacity-50"
                                        disabled={isCurrentlyUpdating}
                                      >
                                        {getStatusIcon(subtopic.id)}
                                      </button>
                                      <span
                                        className={`font-medium ${
                                          isCompleted
                                            ? "text-green-700 line-through"
                                            : "text-gray-800"
                                        }`}
                                      >
                                        {subtopic.name}
                                      </span>
                                    </div>
                                  </td>
                                  <td className="px-4 py-4">
                                    <a
                                      href={subtopic.leetcodeLink}
                                      className="inline-flex items-center space-x-1 text-blue-600 hover:text-blue-800 transition-colors"
                                      target="_blank"
                                      rel="noopener noreferrer"
                                    >
                                      <span>Practice</span>
                                      <ExternalLink className="w-4 h-4" />
                                    </a>
                                  </td>
                                  <td className="px-4 py-4">
                                    <a
                                      href={subtopic.youtubeLink}
                                      className="inline-flex items-center space-x-1 text-red-600 hover:text-red-800 transition-colors"
                                      target="_blank"
                                      rel="noopener noreferrer"
                                    >
                                      <Play className="w-4 h-4" />
                                      <span>Watch</span>
                                    </a>
                                  </td>
                                  <td className="px-4 py-4">
                                    <a
                                      href={subtopic.articleLink}
                                      className="inline-flex items-center space-x-1 text-green-600 hover:text-green-800 transition-colors"
                                      target="_blank"
                                      rel="noopener noreferrer"
                                    >
                                      <BookOpen className="w-4 h-4" />
                                      <span>Read</span>
                                    </a>
                                  </td>
                                  <td className="px-4 py-4">
                                    <span
                                      className={`px-3 py-1 rounded-full text-sm font-medium ${getLevelColor(
                                        subtopic.level
                                      )}`}
                                    >
                                      {subtopic.level}
                                    </span>
                                  </td>
                                  <td className="px-4 py-4">
                                    <span
                                      className={`px-3 py-1 rounded-full text-sm font-medium ${
                                        isCompleted
                                          ? "bg-green-100 text-green-800"
                                          : "bg-yellow-100 text-yellow-800"
                                      }`}
                                    >
                                      {isCompleted ? "Done" : "Pending"}
                                    </span>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Empty State */}
        {!loading && topics.length === 0 && (
          <div className="text-center py-12">
            <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-600 mb-2">
              No Topics Found
            </h3>
            <p className="text-gray-500 mb-4">
              Start by adding some topics to your learning journey.
            </p>
            <button
              onClick={() => {
                fetchTopics();
                fetchUserProgress();
              }}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Refresh Topics
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default LearningDashboard;
