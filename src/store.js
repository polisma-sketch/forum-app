// ============================================================
// Демо-бэкенд на localStorage — работает без сервера
// Для продакшена замените на Firebase (см. README)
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

export function registerUser(email, password, displayName) {
  const users = getUsers();
  if (users[email]) throw new Error('Пользователь уже существует');
  users[email] = { email, password, displayName, createdAt: Date.now() };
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
  return { email: session.email, displayName: session.displayName };
}

export function onAuthChange(callback) {
  const handler = () => callback(getCurrentUser());
  saveSession(getSession()); // ensure listener
  window.addEventListener('storage', handler);
  return () => window.removeEventListener('storage', handler);
}

// --- Sections ---

function getSections() {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.SECTIONS) || '{}');
}

function saveSections(sections) {
  localStorage.setItem(STORAGE_KEYS.SECTIONS, JSON.stringify(sections));
  window.dispatchEvent(new Event('storage'));
}

export function createSection(name) {
  const sections = getSections();
  const id = 'sec_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
  sections[id] = { id, name, createdAt: Date.now() };
  saveSections(sections);
  return sections[id];
}

export function onSectionsChange(callback) {
  const handler = () => callback(getSections());
  window.addEventListener('storage', handler);
  return () => window.removeEventListener('storage', handler);
}

// --- Topics ---

function getTopics() {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.TOPICS) || '{}');
}

function saveTopics(topics) {
  localStorage.setItem(STORAGE_KEYS.TOPICS, JSON.stringify(topics));
  window.dispatchEvent(new Event('storage'));
}

export function createTopic(sectionId, title, author, authorId) {
  const topics = getTopics();
  const id = 'top_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
  topics[id] = { id, sectionId, title, author, authorId, createdAt: Date.now() };
  saveTopics(topics);
  return topics[id];
}

export function onTopicsChange(callback) {
  const handler = () => callback(getTopics());
  window.addEventListener('storage', handler);
  return () => window.removeEventListener('storage', handler);
}

// --- Messages ---

function getMessages() {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.MESSAGES) || '{}');
}

function saveMessages(messages) {
  localStorage.setItem(STORAGE_KEYS.MESSAGES, JSON.stringify(messages));
  window.dispatchEvent(new Event('storage'));
}

export function createMessage(topicId, text, author, authorId) {
  const messages = getMessages();
  if (!messages[topicId]) messages[topicId] = {};
  const id = 'msg_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
  messages[topicId][id] = { id, text, author, authorId, createdAt: Date.now() };
  saveMessages(messages);
  return messages[topicId][id];
}

export function onMessagesChange(callback) {
  const handler = () => callback(getMessages());
  window.addEventListener('storage', handler);
  return () => window.removeEventListener('storage', handler);
}

// --- Likes ---

function getLikes() {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.LIKES) || '{}');
}

function saveLikes(likes) {
  localStorage.setItem(STORAGE_KEYS.LIKES, JSON.stringify(likes));
  window.dispatchEvent(new Event('storage'));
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
  saveLikes(likes);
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
