export const updateUserProgress = async (id) => {
  try {
    const userId = localStorage.getItem("token");
    const response = await fetch(
      `${import.meta.env.VITE_API_URL}/progress/:userId`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`, // Adjust based on your auth setup
        },
        body: JSON.stringify({
          topicId: id,
          status: isDone ? "done" : "undone",
        }),
      }
    );
  } catch (error) {}
};
