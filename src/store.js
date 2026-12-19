// ============================================================
// Демо-бэкенд на localStorage — работает без сервера
// ============================================================

const STORAGE_KEYS = {
  USERS: 'forum_users',
  SESSION: 'forum_session',
  SECTIONS: 'forum_sections',
  TOPICS: 'forum_topics',
  MESSAGES: 'forum_messages',
  LIKES: 'forum_likes',
};

// --- Users / Auth ---

function getUsers() {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '{}');
}

function saveUsers(users) {
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
}

function getSession() {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.SESSION) || 'null');
}

function saveSession(session) {
  localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(session));
}

export function registerUser(email, password, displayName, avatar) {
  const users = getUsers();
  if (users[email]) throw new Error('Пользователь уже существует');
  users[email] = { email, password, displayName, avatar, createdAt: Date.now() };
  saveUsers(users);
  saveSession({ email, displayName });
}

export function loginUser(email, password) {
  const users = getUsers();
  const user = users[email];
  if (!user || user.password !== password) {
    throw new Error('Неверный email или пароль');
  }
  saveSession({ email, displayName: user.displayName });
}

export function logoutUser() {
  localStorage.removeItem(STORAGE_KEYS.SESSION);
}

export function getCurrentUser() {
  const session = getSession();
  if (!session) return null;
  const users = getUsers();
  const user = users[session.email];
  return {
    email: session.email,
    displayName: user?.displayName || session.displayName,
    avatar: user?.avatar,
  };
}

export function updateUser(email, data) {
  const users = getUsers();
  if (users[email]) {
    users[email] = { ...users[email], ...data };
    saveUsers(users);
  }
}

export function getUser(email) {
  const users = getUsers();
  return users[email] || null;
}

export function onAuthChange(callback) {
  const handler = () => callback(getCurrentUser());
  window.addEventListener('storage', handler);
  return () => window.removeEventListener('storage', handler);
}

// --- Sections ---

export function getSections() {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.SECTIONS) || '{}');
}

export function createSection(name) {
  const sections = getSections();
  const id = 'sec_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
  sections[id] = { id, name, createdAt: Date.now() };
  localStorage.setItem(STORAGE_KEYS.SECTIONS, JSON.stringify(sections));
  return sections[id];
}

export function onSectionsChange(callback) {
  const handler = () => callback(getSections());
  window.addEventListener('storage', handler);
  return () => window.removeEventListener('storage', handler);
}

// --- Topics ---

export function getTopics() {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.TOPICS) || '{}');
}

export function createTopic(sectionId, title, author, authorId) {
  const topics = getTopics();
  const id = 'top_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
  topics[id] = { id, sectionId, title, author, authorId, createdAt: Date.now() };
  localStorage.setItem(STORAGE_KEYS.TOPICS, JSON.stringify(topics));
  return topics[id];
}

export function onTopicsChange(callback) {
  const handler = () => callback(getTopics());
  window.addEventListener('storage', handler);
  return () => window.removeEventListener('storage', handler);
}

// --- Messages ---

export function getMessages() {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.MESSAGES) || '{}');
}

export function createMessage(topicId, text, author, authorId, file) {
  const messages = getMessages();
  if (!messages[topicId]) messages[topicId] = {};
  const id = 'msg_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
  const messageData = { id, text, author, authorId, createdAt: Date.now() };
  if (file) {
    messageData.file = file;
  }
  messages[topicId][id] = messageData;
  localStorage.setItem(STORAGE_KEYS.MESSAGES, JSON.stringify(messages));
  return messages[topicId][id];
}

export function onMessagesChange(callback) {
  const handler = () => callback(getMessages());
  window.addEventListener('storage', handler);
  return () => window.removeEventListener('storage', handler);
}

// --- Likes ---

export function getLikes() {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.LIKES) || '{}');
}

export function toggleLike(messageId, userId) {
  const likes = getLikes();
  if (!likes[messageId]) likes[messageId] = [];
  const userLikes = likes[messageId];
  const idx = userLikes.indexOf(userId);
  if (idx >= 0) {
    userLikes.splice(idx, 1);
  } else {
    userLikes.push(userId);
  }
  localStorage.setItem(STORAGE_KEYS.LIKES, JSON.stringify(likes));
  return likes[messageId].length;
}

export function getLikesCount(messageId) {
  const likes = getLikes();
  return (likes[messageId] || []).length;
}

export function onLikesChange(callback) {
  const handler = () => callback(getLikes());
  window.addEventListener('storage', handler);
  return () => window.removeEventListener('storage', handler);
}
