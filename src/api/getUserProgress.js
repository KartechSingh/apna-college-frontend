export const fetchUserProgressPercentage = async () => {
  try {
    const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
    const token = localStorage.getItem("token");

    if (!token) {
      console.error("No token found");
      return null;
    }

    const response = await fetch(`${API_URL}/progress/${token}/report`);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (err) {
    console.error("Error fetching user progress:", err);
    return null;
  }
};
