// ============================================================
// Демо-бэкенд на IndexedDB — работает без сервера
// ============================================================

const DB_NAME = 'forum_db';
const DB_VERSION = 4;

let dbInstance = null;

function openDB() {
  if (dbInstance) return Promise.resolve(dbInstance);

  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      const oldVersion = event.oldVersion;

      // Create stores if they don't exist
      if (!db.objectStoreNames.contains('users')) {
        const userStore = db.createObjectStore('users', { keyPath: 'username' });
        userStore.createIndex('createdAt', 'createdAt', { unique: false });
      }

      if (!db.objectStoreNames.contains('sections')) {
        const sectionStore = db.createObjectStore('sections', { keyPath: 'id' });
        sectionStore.createIndex('createdAt', 'createdAt', { unique: false });
      }

      if (!db.objectStoreNames.contains('topics')) {
        const topicStore = db.createObjectStore('topics', { keyPath: 'id' });
        topicStore.createIndex('sectionId', 'sectionId', { unique: false });
        topicStore.createIndex('createdAt', 'createdAt', { unique: false });
      }

      if (!db.objectStoreNames.contains('messages')) {
        const msgStore = db.createObjectStore('messages', { keyPath: 'id' });
        msgStore.createIndex('topicId', 'topicId', { unique: false });
        msgStore.createIndex('createdAt', 'createdAt', { unique: false });
      }

      if (!db.objectStoreNames.contains('likes')) {
        db.createObjectStore('likes', { keyPath: 'id' });
      }

      if (!db.objectStoreNames.contains('session')) {
        db.createObjectStore('session', { keyPath: 'key' });
      }

      // Migrate from email to username (version 2 -> 3)
      if (oldVersion && oldVersion < 3 && db.objectStoreNames.contains('users')) {
        const oldStore = db.createObjectStore('users_old', { keyPath: 'email' });
        const tx = db.transaction(['users_old', 'users'], 'readwrite');
        
        tx.objectStore('users_old').openCursor().onsuccess = (e) => {
          const cursor = e.target.result;
          if (cursor) {
            const userData = cursor.value;
            const username = userData.email.split('@')[0] || userData.email;
            userData.username = username;
            delete userData.email;
            tx.objectStore('users').put(userData);
            cursor.continue();
          }
        };
      }

      // Delete old store if exists (version 3 -> 4)
      if (oldVersion && oldVersion >= 3 && db.objectStoreNames.contains('users_old')) {
        db.deleteObjectStore('users_old');
      }
    };

    request.onsuccess = (event) => {
      dbInstance = event.target.result;
      resolve(dbInstance);
    };
    request.onerror = (event) => reject(event.target.error);
  });
}

async function getAll(storeName) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const request = store.getAll();
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function put(storeName, data) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    const request = store.put(data);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function remove(storeName, key) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    const request = store.delete(key);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

// --- Users / Auth ---

export async function registerUser(username, password, displayName, avatar) {
  const users = await getAll('users');
  if (users.find(u => u.username === username)) throw new Error('Пользователь уже существует');
  await put('users', { username, password, displayName, avatar, createdAt: Date.now() });
  await put('session', { key: 'current', data: { username, displayName } });
}

export async function loginUser(username, password) {
  const users = await getAll('users');
  const user = users.find(u => u.username === username);
  if (!user || user.password !== password) throw new Error('Неверный логин или пароль');
  if (user.isBanned) throw new Error('Ваш аккаунт заблокирован');
  await put('session', { key: 'current', data: { username, displayName: user.displayName } });
}

export async function logoutUser() {
  await remove('session', 'current');
}

export async function getCurrentUser() {
  try {
    const session = await getAll('session');
    const current = session.find(s => s.key === 'current');
    if (!current) return null;
    const users = await getAll('users');
    const user = users.find(u => u.username === current.data.username);
    return {
      username: current.data.username,
      displayName: user?.displayName || current.data.displayName,
      avatar: user?.avatar,
      isAdmin: user?.isAdmin || false,
      isBanned: user?.isBanned || false,
    };
  } catch {
    return null;
  }
}

export async function updateUser(username, data) {
  const users = await getAll('users');
  const idx = users.findIndex(u => u.username === username);
  if (idx >= 0) {
    users[idx] = { ...users[idx], ...data };
    await put('users', users[idx]);
  }
}

export async function getUser(username) {
  const users = await getAll('users');
  return users.find(u => u.username === username) || null;
}

// --- Admin Functions ---

export async function createAdminUser(username, password, displayName, avatar) {
  const users = await getAll('users');
  if (users.find(u => u.username === username)) {
    // Admin already exists, ensure admin rights
    const idx = users.findIndex(u => u.username === username);
    if (idx >= 0 && !users[idx].isAdmin) {
      users[idx].isAdmin = true;
      await put('users', users[idx]);
    }
    return true;
  }
  await put('users', {
    username,
    password,
    displayName,
    avatar,
    isAdmin: true,
    createdAt: Date.now(),
  });
  return true;
}

export async function initializeAdminUser() {
  return createAdminUser(
    'TANIGAL',
    'Polismasd2009',
    'TANIGAL',
    null
  );
}

export async function getAdmins() {
  const users = await getAll('users');
  return users.filter(u => u.isAdmin);
}

export async function getAllUsers() {
  return getAll('users');
}

export async function makeAdmin(username) {
  const users = await getAll('users');
  const idx = users.findIndex(u => u.username === username);
  if (idx >= 0) {
    users[idx] = { ...users[idx], isAdmin: true };
    await put('users', users[idx]);
  }
}

export async function removeAdmin(username) {
  const users = await getAll('users');
  const idx = users.findIndex(u => u.username === username);
  if (idx >= 0) {
    users[idx] = { ...users[idx], isAdmin: false };
    await put('users', users[idx]);
  }
}

export async function banUser(username) {
  const users = await getAll('users');
  const idx = users.findIndex(u => u.username === username);
  if (idx >= 0) {
    users[idx] = { ...users[idx], isBanned: true };
    await put('users', users[idx]);
  }
}

export async function unbanUser(username) {
  const users = await getAll('users');
  const idx = users.findIndex(u => u.username === username);
  if (idx >= 0) {
    users[idx] = { ...users[idx], isBanned: false };
    await put('users', users[idx]);
  }
}

export async function deleteUser(username) {
  await remove('users', username);
}

export async function deleteMessage(messageId) {
  await remove('messages', messageId);
}

export async function deleteTopic(topicId) {
  // Delete all messages in topic
  const messages = await getAll('messages');
  const topicMessages = messages.filter(m => m.topicId === topicId);
  for (const msg of topicMessages) {
    await remove('messages', msg.id);
  }
  await remove('topics', topicId);
}

export async function deleteSection(sectionId) {
  // Delete all topics in section
  const topics = await getAll('topics');
  const sectionTopics = topics.filter(t => t.sectionId === sectionId);
  for (const topic of sectionTopics) {
    await deleteTopic(topic.id);
  }
  await remove('sections', sectionId);
}

// --- Sections ---

export async function getSections() {
  const items = await getAll('sections');
  return Object.fromEntries(items.map(s => [s.id, s]));
}

export async function createSection(name) {
  const id = 'sec_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
  await put('sections', { id, name, createdAt: Date.now() });
}

// --- Topics ---

export async function getTopics() {
  const items = await getAll('topics');
  return Object.fromEntries(items.map(t => [t.id, t]));
}

export async function createTopic(sectionId, title, author, authorId) {
  const id = 'top_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
  await put('topics', { id, sectionId, title, author, authorId, createdAt: Date.now() });
}

// --- Messages ---

const THREE_DAYS = 3 * 24 * 60 * 60 * 1000;

async function cleanupOldMessages() {
  const now = Date.now();
  const messages = await getAll('messages');
  const oldMessages = messages.filter(m => m.createdAt < now - THREE_DAYS);
  for (const msg of oldMessages) {
    await remove('messages', msg.id);
  }
  return oldMessages.length;
}

export async function getMessages() {
  // Cleanup old messages
  cleanupOldMessages();
  
  const items = await getAll('messages');
  const result = {};
  for (const msg of items) {
    const topicId = msg.topicId;
    if (!result[topicId]) result[topicId] = {};
    result[topicId][msg.id] = msg;
  }
  return result;
}

export async function createMessage(topicId, text, author, authorId, file) {
  const id = 'msg_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
  const messageData = { id, text, author, authorId, topicId, createdAt: Date.now() };
  if (file) messageData.file = file;
  await put('messages', messageData);
}

// --- Likes ---

export async function getLikes() {
  const items = await getAll('likes');
  return Object.fromEntries(items.map(l => [l.id, l.userIds || []]));
}

export async function toggleLike(messageId, userId) {
  const items = await getAll('likes');
  let like = items.find(l => l.id === messageId);
  
  if (!like) {
    like = { id: messageId, userIds: [userId] };
  } else {
    const idx = like.userIds.indexOf(userId);
    if (idx >= 0) {
      like.userIds.splice(idx, 1);
    } else {
      like.userIds.push(userId);
    }
  }
  
  await put('likes', like);
  return like.userIds.length;
}

export async function getLikesCount(messageId) {
  const items = await getAll('likes');
  const like = items.find(l => l.id === messageId);
  return like ? like.userIds.length : 0;
}
