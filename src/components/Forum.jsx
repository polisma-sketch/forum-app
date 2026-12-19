import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import {
  createSection,
  createTopic,
  createMessage,
  toggleLike,
  getLikesCount,
  getUser,
  getSections,
  getTopics,
  getMessages,
  getLikes,
  onSectionsChange,
  onTopicsChange,
  onMessagesChange,
  onLikesChange,
} from '../store';
import Topic from './Topic';
import './Forum.css';

function getAvatar(email) {
  const user = getUser(email);
  if (user?.avatar) return user.avatar;
  const colors = ['#e67e22','#2980b9','#27ae60','#8e44ad','#c0392b','#16a085','#d35400','#2c3e50'];
  const name = email.split('@')[0];
  const initials = name.slice(0, 2).toUpperCase();
  const canvas = document.createElement('canvas');
  canvas.width = 100;
  canvas.height = 100;
  const ctx = canvas.getContext('2d');
  const color = colors[name.charCodeAt(0) % colors.length];
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 100, 100);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 40px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(initials, 50, 50);
  return canvas.toDataURL('image/png');
}

export default function Forum() {
  const { user, logout, setAvatar, refreshUser } = useAuth();
  const [sections, setSections] = useState({});
  const [topics, setTopics] = useState({});
  const [messages, setMessages] = useState({});
  const [likes, setLikes] = useState({});
  const [activeSection, setActiveSection] = useState(null);
  const [activeTopic, setActiveTopic] = useState(null);
  const [showNewSection, setShowNewSection] = useState(false);
  const [showNewTopic, setShowNewTopic] = useState(false);
  const [showNewMessage, setShowNewMessage] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showOnlineChat, setShowOnlineChat] = useState(false);
  const [newSectionName, setNewSectionName] = useState('');
  const [newTopicTitle, setNewTopicTitle] = useState('');
  const [newMessageText, setNewMessageText] = useState('');
  const [onlineMessage, setOnlineMessage] = useState('');
  const [messageFile, setMessageFile] = useState(null);
  const [onlineFile, setOnlineFile] = useState(null);
  const [avatarFile, setAvatarFile] = useState(null);
  const prevMessagesRef = useRef(JSON.stringify({}));
  const prevTopicsRef = useRef(JSON.stringify({}));
  const prevLikesRef = useRef(JSON.stringify({}));

  // File size limits (in bytes)
  const MAX_IMAGE_SIZE = 2 * 1024 * 1024; // 2MB
  const MAX_AUDIO_SIZE = 5 * 1024 * 1024; // 5MB

  // Polling for real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      const currentMessages = JSON.stringify(getMessages());
      const currentTopics = JSON.stringify(getTopics());
      const currentLikes = JSON.stringify(getLikes());

      if (currentMessages !== prevMessagesRef.current) {
        prevMessagesRef.current = currentMessages;
        setMessages(getMessages());
      }
      if (currentTopics !== prevTopicsRef.current) {
        prevTopicsRef.current = currentTopics;
        setTopics(getTopics());
      }
      if (currentLikes !== prevLikesRef.current) {
        prevLikesRef.current = currentLikes;
        setLikes(getLikes());
      }
    }, 500);

    return () => clearInterval(interval);
  }, []);

  // Initial load + storage events
  useEffect(() => {
    setMessages(getMessages());
    setTopics(getTopics());
    setLikes(getLikes());
    setSections(getSections());

    const unsubS = onSectionsChange(setSections);
    const unsubT = onTopicsChange(setTopics);
    const unsubM = onMessagesChange(setMessages);
    const unsubL = onLikesChange(setLikes);
    return () => {
      unsubS();
      unsubT();
      unsubM();
      unsubL();
    };
  }, []);

  const handleCreateSection = async () => {
    if (!newSectionName.trim()) return;
    createSection(newSectionName.trim());
    setNewSectionName('');
    setShowNewSection(false);
  };

  const handleCreateTopic = async () => {
    if (!newTopicTitle.trim() || !activeSection) return;
    createTopic(activeSection, newTopicTitle.trim(), user.displayName || user.email, user.email);
    setNewTopicTitle('');
    setShowNewTopic(false);
  };

  const handleSendMessage = async () => {
    if (!newMessageText.trim() && !messageFile) return;
    
    let fileData = null;
    if (messageFile) {
      const reader = new FileReader();
      fileData = await new Promise((resolve) => {
        reader.onload = (e) => resolve({
          name: messageFile.name,
          type: messageFile.type,
          data: e.target.result,
        });
        reader.readAsDataURL(messageFile);
      });
    }
    
    createMessage(activeTopic, newMessageText.trim(), user.displayName || user.email, user.email, fileData);
    setNewMessageText('');
    setMessageFile(null);
    setShowNewMessage(false);
  };

  const handleSendOnlineMessage = async () => {
    if (!onlineMessage.trim() && !onlineFile) return;
    
    let fileData = null;
    if (onlineFile) {
      const reader = new FileReader();
      fileData = await new Promise((resolve) => {
        reader.onload = (e) => resolve({
          name: onlineFile.name,
          type: onlineFile.type,
          data: e.target.result,
        });
        reader.readAsDataURL(onlineFile);
      });
    }
    
    const onlineId = 'online_' + Date.now();
    createMessage(onlineId, onlineMessage.trim(), user.displayName || user.email, user.email, fileData);
    setOnlineMessage('');
    setOnlineFile(null);
  };

  const handleLike = async (messageId) => {
    toggleLike(messageId, user.email);
  };

  const handleAvatarUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setAvatarFile(ev.target.result);
      setAvatar(ev.target.result);
      setTimeout(refreshUser, 100);
    };
    reader.readAsDataURL(file);
  };

  const handleMessageFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    const isImage = file.type.startsWith('image/');
    const isAudio = file.type.startsWith('audio/');
    
    if (!isImage && !isAudio) {
      alert('Можно загружать только изображения и аудиофайлы');
      return;
    }
    
    const maxSize = isImage ? MAX_IMAGE_SIZE : MAX_AUDIO_SIZE;
    if (file.size > maxSize) {
      alert(isImage ? 'Изображение слишком большое (макс. 2MB)' : 'Аудиофайл слишком большой (макс. 5MB)');
      return;
    }
    
    setMessageFile(file);
  };

  const handleOnlineFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    const isImage = file.type.startsWith('image/');
    const isAudio = file.type.startsWith('audio/');
    
    if (!isImage && !isAudio) {
      alert('Можно загружать только изображения и аудиофайлы');
      return;
    }
    
    const maxSize = isImage ? MAX_IMAGE_SIZE : MAX_AUDIO_SIZE;
    if (file.size > maxSize) {
      alert(isImage ? 'Изображение слишком большое (макс. 2MB)' : 'Аудиофайл слишком большой (макс. 5MB)');
      return;
    }
    
    setOnlineFile(file);
  };

  const clearMessageFile = () => setMessageFile(null);
  const clearOnlineFile = () => setOnlineFile(null);

  const renderFileAttachment = (msg) => {
    if (!msg.file) return null;
    
    if (msg.file.type.startsWith('image/')) {
      return (
        <div className="message-image">
          <img src={msg.file.data} alt={msg.file.name} />
          <a href={msg.file.data} download={msg.file.name} className="download-link">📥 Скачать</a>
        </div>
      );
    }
    
    if (msg.file.type.startsWith('audio/')) {
      return (
        <div className="message-audio">
          <audio controls src={msg.file.data}>
            Ваш браузер не поддерживает аудио
          </audio>
          <a href={msg.file.data} download={msg.file.name} className="download-link">📥 Скачать</a>
        </div>
      );
    }
    
    return null;
  };

  const getTopicMessages = (topicId) => {
    const topicMessages = messages[topicId] || {};
    return Object.values(topicMessages).sort((a, b) => a.createdAt - b.createdAt);
  };

  const getTopicsInSection = (sectionId) => {
    return Object.values(topics).filter((t) => t.sectionId === sectionId);
  };

  const getOnlineMessages = () => {
    const allMessages = messages || {};
    const onlineMsgs = [];
    for (const topicId of Object.keys(allMessages)) {
      if (topicId.startsWith('online_')) {
        for (const msg of Object.values(allMessages[topicId])) {
          onlineMsgs.push(msg);
        }
      }
    }
    return onlineMsgs.sort((a, b) => a.createdAt - b.createdAt);
  };

  const activeTopicData = activeTopic ? topics[activeTopic] : null;
  const activeSectionData = activeSection ? sections[activeSection] : null;

  return (
    <div className="forum-container">
      <header className="forum-header">
        <h1>Форум</h1>
        <div className="user-info">
          <button onClick={() => setShowProfile(!showProfile)} className="profile-btn">
            <img src={getAvatar(user.email)} alt="avatar" className="header-avatar" />
            <span>{user.displayName || user.email}</span>
          </button>
          <button onClick={logout} className="logout-btn">Выйти</button>
        </div>
      </header>

      {/* Navigation tabs */}
      <div className="nav-tabs">
        <button
          className={`nav-tab ${!activeSection && !activeTopic && !showOnlineChat ? 'active' : ''}`}
          onClick={() => { setActiveSection(null); setActiveTopic(null); setShowOnlineChat(false); }}
        >
          📋 Разделы
        </button>
        <button
          className={`nav-tab ${showOnlineChat ? 'active' : ''}`}
          onClick={() => { setShowOnlineChat(true); setActiveSection(null); setActiveTopic(null); }}
        >
          💬 Онлайн-чат
        </button>
      </div>

      {/* Online Chat */}
      {showOnlineChat && (
        <div className="online-chat-container">
          <div className="online-chat-header">
            <h2>💬 Общий онлайн-чат</h2>
            <span className="online-indicator">● Онлайн</span>
          </div>

          <div className="online-chat-messages">
            {getOnlineMessages().map((msg) => {
              const count = getLikesCount(msg.id);
              const hasLiked = likes[msg.id]?.includes(user.email);
              return (
                <div key={msg.id} className="message">
                  <div className="message-header">
                    <img src={getAvatar(msg.authorId)} alt="" className="msg-avatar" />
                    <div>
                      <span className="message-author">{msg.author}</span>
                      <span className="message-time">{new Date(msg.createdAt).toLocaleString('ru-RU')}</span>
                    </div>
                  </div>
                  {msg.text && <p className="message-text">{msg.text}</p>}
                  {renderFileAttachment(msg)}
                  <div className="message-actions">
                    <button
                      onClick={() => handleLike(msg.id)}
                      className={`like-btn ${hasLiked ? 'liked' : ''}`}
                    >
                      {hasLiked ? '❤️' : '🤍'} {count > 0 && count}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="online-chat-input">
            <input
              type="text"
              placeholder="Написать в общий чат..."
              value={onlineMessage}
              onChange={(e) => setOnlineMessage(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendOnlineMessage()}
            />
            <label className="file-upload-btn">
              📎
              <input type="file" accept="image/*,audio/*" onChange={handleOnlineFileUpload} hidden />
            </label>
            {onlineFile && (
              <div className="file-preview">
                <span>{onlineFile.name}</span>
                <button onClick={clearOnlineFile} className="remove-file">×</button>
              </div>
            )}
            <button onClick={handleSendOnlineMessage}>Отправить</button>
          </div>
        </div>
      )}

      {/* Forum sections */}
      {!showOnlineChat && !activeTopic && (
        <div className="forum-content">
          <div className="sections-list">
            <div className="sections-header">
              <h2>Разделы</h2>
              <button onClick={() => setShowNewSection(true)} className="new-section-btn">+ Новый раздел</button>
            </div>

            {showNewSection && (
              <div className="new-section-form">
                <input type="text" placeholder="Название раздела" value={newSectionName} onChange={(e) => setNewSectionName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleCreateSection()} />
                <button onClick={handleCreateSection}>Создать</button>
              </div>
            )}

            {Object.values(sections).map((section) => (
              <div key={section.id} className="section-item" onClick={() => setActiveSection(section.id)}>
                <div className="section-info">
                  <h3>{section.name}</h3>
                  <span className="topic-count">{getTopicsInSection(section.id).length} тем</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Topics list */}
      {!showOnlineChat && activeSection && !activeTopic && (
        <div className="topics-list">
          <button onClick={() => setActiveSection(null)} className="back-btn">← Назад к разделам</button>
          <div className="topics-header">
            <h2>{activeSectionData?.name}</h2>
            <button onClick={() => setShowNewTopic(true)} className="new-topic-btn">+ Новая тема</button>
          </div>

          {showNewTopic && (
            <div className="new-topic-form">
              <input type="text" placeholder="Название темы" value={newTopicTitle} onChange={(e) => setNewTopicTitle(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleCreateTopic()} />
              <button onClick={handleCreateTopic}>Создать</button>
            </div>
          )}

          {getTopicsInSection(activeSection).map((topic) => (
            <Topic key={topic.id} topic={topic} onClick={() => setActiveTopic(topic.id)} />
          ))}
        </div>
      )}

      {/* Topic chat */}
      {!showOnlineChat && activeTopic && (
        <div className="chat-container">
          <button onClick={() => setActiveTopic(null)} className="back-btn">← Назад к темам</button>
          <div className="chat-header">
            <h2>{activeSectionData?.name} / {activeTopicData?.title}</h2>
          </div>

          <div className="chat-messages">
            {getTopicMessages(activeTopic).map((msg) => {
              const count = getLikesCount(msg.id);
              const hasLiked = likes[msg.id]?.includes(user.email);
              return (
                <div key={msg.id} className="message">
                  <div className="message-header">
                    <img src={getAvatar(msg.authorId)} alt="" className="msg-avatar" />
                    <div>
                      <span className="message-author">{msg.author}</span>
                      <span className="message-time">{new Date(msg.createdAt).toLocaleString('ru-RU')}</span>
                    </div>
                  </div>
                  {msg.text && <p className="message-text">{msg.text}</p>}
                  {renderFileAttachment(msg)}
                  <div className="message-actions">
                    <button
                      onClick={() => handleLike(msg.id)}
                      className={`like-btn ${hasLiked ? 'liked' : ''}`}
                    >
                      {hasLiked ? '❤️' : '🤍'} {count > 0 && count}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {showNewMessage && (
            <div className="new-message-form">
              <input type="text" placeholder="Написать сообщение..." value={newMessageText} onChange={(e) => setNewMessageText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()} />
              <label className="file-upload-btn">
                📎
                <input type="file" accept="image/*,audio/*" onChange={handleMessageFileUpload} hidden />
              </label>
              {messageFile && (
                <div className="file-preview">
                  <span>{messageFile.name}</span>
                  <button onClick={clearMessageFile} className="remove-file">×</button>
                </div>
              )}
              <button onClick={handleSendMessage}>Отправить</button>
            </div>
          )}

          <button onClick={() => setShowNewMessage(true)} className="new-message-btn">💬 Написать</button>
        </div>
      )}
    </div>
  );
}
