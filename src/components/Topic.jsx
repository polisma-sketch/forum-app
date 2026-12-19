import './Topic.css';

export default function Topic({ topic, onClick }) {
  return (
    <div className="topic-item" onClick={onClick}>
      <div className="topic-info">
        <h3>{topic.title}</h3>
        <div className="topic-meta">
          <span>{topic.author}</span>
          <span>{new Date(topic.createdAt).toLocaleString('ru-RU')}</span>
        </div>
      </div>
    </div>
  );
}
