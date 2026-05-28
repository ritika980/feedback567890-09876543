const fs = require("fs/promises");
const path = require("path");
const { randomUUID } = require("crypto");

const dataDir = path.join(__dirname, "..", "data");
const dataFile = path.join(dataDir, "store.json");

const initialStore = {
  users: [],
  feedbacks: []
};

const ensureStore = async () => {
  try {
    await fs.access(dataFile);
  } catch {
    await fs.mkdir(dataDir, { recursive: true });
    await fs.writeFile(dataFile, JSON.stringify(initialStore, null, 2));
  }
};

const readStore = async () => {
  await ensureStore();

  const raw = await fs.readFile(dataFile, "utf8");

  return raw.trim() ? JSON.parse(raw) : { ...initialStore };
};

const writeStore = async (store) => {
  await fs.mkdir(dataDir, { recursive: true });
  await fs.writeFile(dataFile, JSON.stringify(store, null, 2));
};

const createUser = async ({ name, email, password }) => {
  const store = await readStore();
  const normalizedEmail = email.toLowerCase();

  const existingUser = store.users.find(
    (user) => user.email.toLowerCase() === normalizedEmail
  );

  if (existingUser) {
    return null;
  }

  const user = {
    id: randomUUID(),
    name,
    email: normalizedEmail,
    password,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  store.users.push(user);
  await writeStore(store);

  return user;
};

const findUserByEmail = async (email) => {
  const store = await readStore();
  return store.users.find((user) => user.email.toLowerCase() === email.toLowerCase()) || null;
};

const listFeedbacks = async (userId) => {
  const store = await readStore();
  return store.feedbacks
    .filter((feedback) => feedback.createdBy === userId)
    .sort((first, second) => new Date(second.createdAt) - new Date(first.createdAt));
};

const findFeedbackById = async (id, userId) => {
  const store = await readStore();
  return (
    store.feedbacks.find(
      (feedback) => feedback.id === id && feedback.createdBy === userId
    ) || null
  );
};

const createFeedback = async ({ title, message, category, rating, createdBy }) => {
  const store = await readStore();

  const feedback = {
    id: randomUUID(),
    title,
    message,
    category: category || "Suggestion",
    rating: rating ? Number(rating) : undefined,
    createdBy,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  store.feedbacks.push(feedback);
  await writeStore(store);

  return feedback;
};

const updateFeedback = async (id, userId, updates) => {
  const store = await readStore();
  const index = store.feedbacks.findIndex(
    (feedback) => feedback.id === id && feedback.createdBy === userId
  );

  if (index === -1) {
    return null;
  }

  const current = store.feedbacks[index];
  const nextFeedback = {
    ...current,
    ...updates,
    category: updates.category || current.category,
    updatedAt: new Date().toISOString()
  };

  if (updates.rating === undefined || updates.rating === null || updates.rating === "") {
    nextFeedback.rating = current.rating;
  } else {
    nextFeedback.rating = Number(updates.rating);
  }

  store.feedbacks[index] = nextFeedback;
  await writeStore(store);

  return nextFeedback;
};

const deleteFeedback = async (id, userId) => {
  const store = await readStore();
  const index = store.feedbacks.findIndex(
    (feedback) => feedback.id === id && feedback.createdBy === userId
  );

  if (index === -1) {
    return false;
  }

  store.feedbacks.splice(index, 1);
  await writeStore(store);

  return true;
};

module.exports = {
  createUser,
  findUserByEmail,
  listFeedbacks,
  findFeedbackById,
  createFeedback,
  updateFeedback,
  deleteFeedback
};