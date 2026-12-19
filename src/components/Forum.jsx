import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import {
  createSection,
  createTopic,
  createMessage,
  toggleLike,
  getLikesCount,
  onSectionsChange,
  onTopicsChange,
  onMessagesChange,
  onLikesChange,
} from '../store';
import Topic from './Topic';
import './Forum.css';

export default function Forum() {
  const { user, logout } = useAuth();
  const [sections, setSections] = useState({});
  const [topics, setTopics] = useState({});
  const [messages, setMessages] = useState({});
  const [likes, setLikes] = useState({});
  const [activeSection, setActiveSection] = useState(null);
  const [activeTopic, setActiveTopic] = useState(null);
  const [showNewSection, setShowNewSection] = useState(false);
  const [showNewTopic, setShowNewTopic] = useState(false);
  const [showNewMessage, setShowNewMessage] = useState(false);
  const [newSectionName, setNewSectionName] = useState('');
  const [newTopicTitle, setNewTopicTitle] = useState('');
  const [newMessageText, setNewMessageText] = useState('');

  useEffect(() => {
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
    if (!newMessageText.trim() || !activeTopic) return;
    createMessage(activeTopic, newMessageText.trim(), user.displayName || user.email, user.email);
    setNewMessageText('');
    setShowNewMessage(false);
  };

  const handleLike = async (messageId) => {
    toggleLike(messageId, user.email);
  };

  const getTopicMessages = (topicId) => {
    const topicMessages = messages[topicId] || {};
    return Object.values(topicMessages).sort((a, b) => a.createdAt - b.createdAt);
  };

  const getTopicsInSection = (sectionId) => {
    return Object.values(topics).filter((t) => t.sectionId === sectionId);
  };

  const activeTopicData = activeTopic ? topics[activeTopic] : null;
  const activeSectionData = activeSection ? sections[activeSection] : null;

  return (
    <div className="forum-container">
      <header className="forum-header">
        <h1>Форум</h1>
        <div className="user-info">
          <span>{user.displayName || user.email}</span>
          <button onClick={logout} className="logout-btn">Выйти</button>
        </div>
      </header>

      {!activeTopic ? (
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
      ) : !activeSection ? (
        <div className="topics-list">
          <button onClick={() => { setActiveTopic(null); setActiveSection(null); }} className="back-btn">← Назад к разделам</button>
          <div className="topics-header">
            <h2>{activeSectionData?.name} / {activeTopicData?.title}</h2>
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
      ) : (
        <div className="chat-container">
          <button onClick={() => setActiveTopic(null)} className="back-btn">← Назад к темам</button>
          <div className="chat-header">
            <h2>{activeSectionData?.name} / {activeTopicData?.title}</h2>
          </div>

          <div className="chat-messages">
            {getTopicMessages(activeTopic).map((msg) => (
              <div key={msg.id} className="message">
                <div className="message-header">
                  <span className="message-author">{msg.author}</span>
                  <span className="message-time">{new Date(msg.createdAt).toLocaleString('ru-RU')}</span>
                </div>
                <p className="message-text">{msg.text}</p>
                <div className="message-actions">
                  <button onClick={() => handleLike(msg.id)} className={`like-btn ${getLikesCount(msg.id) > 0 ? 'liked' : ''}`}>❤ {getLikesCount(msg.id)}</button>
                </div>
              </div>
            ))}
          </div>

          {showNewMessage && (
            <div className="new-message-form">
              <input type="text" placeholder="Написать сообщение..." value={newMessageText} onChange={(e) => setNewMessageText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()} />
              <button onClick={handleSendMessage}>Отправить</button>
            </div>
          )}

          <button onClick={() => setShowNewMessage(true)} className="new-message-btn">💬 Написать</button>
        </div>
      )}
    </div>
  );
}
